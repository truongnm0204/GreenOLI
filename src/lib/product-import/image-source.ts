import fs from "node:fs";
import path from "node:path";

import { unzipSync } from "fflate";

export const IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const MAX_IMAGE_BYTES = 25 * 1024 * 1024;
const MAX_ZIP_ENTRIES = 2000;

/** Nguồn ảnh tra theo TÊN FILE (không phân biệt hoa thường, thư mục, dạng Unicode). */
export type ImageSource = {
  /** Đường dẫn gốc của ảnh, hoặc undefined nếu không có. Ném lỗi nếu tên file bị trùng. */
  find: (fileName: string) => string | undefined;
  read: (sourcePath: string) => Buffer;
};

export const baseName = (value: string) => value.replace(/\\/g, "/").split("/").pop()!.trim().normalize("NFC");
const lookupKey = (value: string) => baseName(value).toLowerCase();
const isImage = (value: string) => IMAGE_EXTENSIONS.has(path.extname(value).toLowerCase());

function createSource(paths: string[], read: (sourcePath: string) => Buffer, display = (value: string) => value): ImageSource {
  const byName = new Map<string, string[]>();
  for (const item of paths) {
    const key = lookupKey(display(item));
    byName.set(key, [...(byName.get(key) ?? []), item]);
  }
  return {
    read,
    find: (fileName) => {
      const matches = byName.get(lookupKey(fileName)) ?? [];
      if (matches.length > 1 && !matches.every((item) => read(item).equals(read(matches[0])))) {
        throw new Error(`Có ${matches.length} ảnh khác nhau cùng tên "${baseName(fileName)}", hãy đổi tên để phân biệt`);
      }
      return matches[0];
    },
  };
}

export const emptyImageSource = () => createSource([], () => Buffer.alloc(0));

export function directoryImageSource(root: string): ImageSource {
  const files = fs
    .readdirSync(root, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && isImage(entry.name))
    .map((entry) => path.join(entry.parentPath, entry.name));
  return createSource(files, (file) => fs.readFileSync(file));
}

/** ZIP tạo trên Windows có thể không bật cờ UTF-8 nên tên tiếng Việt bị đọc thành Latin-1. */
function repairZipName(name: string) {
  if (!/[\u0080-\u00ff]/.test(name) || /[^\u0000-\u00ff]/.test(name)) return name;
  const decoded = Buffer.from(name, "latin1").toString("utf8");
  return decoded.includes("\ufffd") ? name : decoded;
}

/** Chỉ giải nén từng ảnh khi cần, để không giữ toàn bộ ZIP đã bung trong RAM. */
export function zipImageSource(buffer: Buffer): ImageSource {
  const names: string[] = [];
  let entries = 0;
  unzipSync(buffer, {
    filter: (file) => {
      entries += 1;
      if (entries > MAX_ZIP_ENTRIES) throw new Error(`ZIP có quá ${MAX_ZIP_ENTRIES} file.`);
      if (file.name.startsWith("__MACOSX/") || !isImage(file.name)) return false;
      if (file.originalSize > MAX_IMAGE_BYTES) {
        throw new Error(`Ảnh "${repairZipName(file.name)}" lớn hơn ${MAX_IMAGE_BYTES / 1024 / 1024} MB.`);
      }
      names.push(file.name);
      return false;
    },
  });
  const read = (name: string) => Buffer.from(unzipSync(buffer, { filter: (file) => file.name === name })[name]);
  return createSource(names, read, repairZipName);
}
