import fs from "node:fs";
import path from "node:path";

import type { Payload } from "payload";
import sharp from "sharp";

import { slugify } from "../slugify.ts";
import { baseName, type ImageSource } from "./image-source.ts";
import { isSamePicture } from "./same-picture.ts";

const MAX_DIMENSION = 1600;
const WEBP_QUALITY = 82;

/** "Ảnh Mythic 1L.PNG" → "anh-mythic-1l.webp" */
const webpName = (fileName: string) => `${slugify(path.parse(baseName(fileName)).name) || "anh"}.webp`;

/**
 * Tìm hoặc tải ảnh lên collection media theo tên file, nén sang WebP.
 * Ảnh đã có trong CMS cùng tên thì dùng lại, không ghi đè.
 */
export function createMediaImporter(payload: Payload, images: ImageSource, dryRun: boolean) {
  const stats = { uploaded: 0, reused: 0 };
  const warnings: string[] = [];
  const cache = new Map<string, Promise<number | undefined>>();
  const sourceByTarget = new Map<string, string>();
  const upload = payload.collections.media.config.upload;
  const mediaDir = path.resolve(upload.staticDir ?? "public/media");

  const findExisting = async (filename: string) => {
    const { docs } = await payload.find({
      collection: "media",
      depth: 0,
      limit: 1,
      where: { filename: { equals: filename } },
    });
    return docs[0];
  };

  const resolveImage = async (fileName: string, alt: string) => {
    const target = webpName(fileName);
    const sourcePath = images.find(fileName);

    if (!sourcePath) {
      const existing = (await findExisting(target)) ?? (await findExisting(baseName(fileName)));
      if (existing) stats.reused += 1;
      return existing?.id;
    }

    const previous = sourceByTarget.get(target);
    if (previous && previous !== sourcePath) {
      throw new Error(`Ảnh "${baseName(previous)}" và "${baseName(sourcePath)}" trùng tên sau khi nén, hãy đổi tên một ảnh`);
    }
    sourceByTarget.set(target, sourcePath);

    let data: Buffer;
    try {
      data = await sharp(images.read(sourcePath))
        .rotate()
        .resize({ width: MAX_DIMENSION, height: MAX_DIMENSION, fit: "inside", withoutEnlargement: true })
        .webp({ quality: WEBP_QUALITY })
        .toBuffer();
    } catch {
      throw new Error(`Không đọc được ảnh "${baseName(fileName)}" (file hỏng hoặc sai định dạng)`);
    }

    const file = { data, mimetype: "image/webp", name: target, size: data.length };
    const existing = await findExisting(target);
    const existingPath = path.join(mediaDir, target);
    if (existing && fs.existsSync(existingPath)) {
      if (!(await isSamePicture(fs.readFileSync(existingPath), data))) {
        warnings.push(`Ảnh "${target}" đã có trong CMS với nội dung khác, đang giữ ảnh cũ. Muốn thay thì đổi tên file ảnh.`);
      }
      stats.reused += 1;
      return existing.id;
    }

    stats.uploaded += 1;
    if (dryRun) return existing?.id ?? 0;
    // Tới đây bản ghi hoặc file trên đĩa đang thiếu một bên (hoặc cả hai). Cho ghi đè để giữ đúng tên,
    // tránh Payload tự thêm hậu tố "-1" khiến lần nhập sau không nhận ra ảnh.
    const saved = existing
      ? await payload.update({ collection: "media", id: existing.id, data: {}, file, overwriteExistingFiles: true })
      : await payload.create({ collection: "media", data: { alt }, file, overwriteExistingFiles: true });
    return saved.id;
  };

  return {
    stats,
    warnings,
    /** undefined = không tìm thấy ảnh; 0 = ảnh sẽ được tải lên (chỉ khi chạy thử). */
    resolve: (fileName: string, alt: string): Promise<number | undefined> => {
      if (!fileName) return Promise.resolve(undefined);
      const key = baseName(fileName).toLowerCase();
      const cached = cache.get(key) ?? resolveImage(fileName, alt);
      cache.set(key, cached);
      return cached;
    },
  };
}

export type MediaImporter = ReturnType<typeof createMediaImporter>;
