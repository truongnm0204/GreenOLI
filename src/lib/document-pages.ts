import fs from "node:fs/promises";
import path from "node:path";

import { PDFiumLibrary, type PDFiumDocument } from "@hyzyla/pdfium";
import sharp from "sharp";

import { getPayloadClient } from "@/lib/payload-client";
import { isViewableDocument } from "@/lib/public-document";

/**
 * Render từng trang PDF trong collection `documents` thành ảnh WebP ở server.
 * Mỗi trang chỉ render một lần rồi giữ trên đĩa; admin thay file thì `version` đổi và render lại.
 */

export type DocumentManifest = {
  version: string;
  pages: Array<{ width: number; height: number }>;
};

type SourceDocument = { filePath: string; cacheDir: string; version: string };

const CACHE_ROOT = path.join(process.cwd(), ".next/cache/document-pages");
/** Đủ nét khi phóng to 2 lần trên điện thoại; chặn chiều cao cho trang khổ rất dài. */
const MAX_WIDTH = 1400;
const MAX_HEIGHT = 4000;

/** Lần lượt từng việc: PDFium chạy đồng bộ, render song song chỉ tốn thêm RAM. */
let queue: Promise<unknown> = Promise.resolve();
function enqueue<T>(job: () => Promise<T>): Promise<T> {
  const result = queue.then(job);
  queue = result.catch(() => undefined);
  return result;
}

/** Mở thư viện riêng cho mỗi lần dùng: đóng lại là trả hết bộ nhớ, file lỗi không ảnh hưởng lần sau. */
async function withPdf<T>(filePath: string, job: (pdf: PDFiumDocument) => Promise<T>): Promise<T> {
  const data = await fs.readFile(filePath);
  const library = await PDFiumLibrary.init();
  try {
    const pdf = await library.loadDocument(data);
    try {
      return await job(pdf);
    } finally {
      pdf.destroy();
    }
  } finally {
    library.destroy();
  }
}

async function readCache(file: string): Promise<Buffer | null> {
  return fs.readFile(file).catch(() => null);
}

async function removeOldVersions({ cacheDir, version }: SourceDocument) {
  const versions = await fs.readdir(cacheDir).catch(() => []);
  await Promise.all(
    versions
      .filter((name) => name !== version)
      .map((name) => fs.rm(path.join(cacheDir, name), { recursive: true, force: true })),
  );
}

/** Đọc cache, chưa có thì tạo rồi ghi lại (file tạm + đổi tên để không ai đọc phải file ghi dở). */
async function cached(
  source: SourceDocument,
  name: string,
  create: () => Promise<Buffer>,
): Promise<Buffer> {
  const file = path.join(source.cacheDir, source.version, name);
  const hit = await readCache(file);
  if (hit) return hit;

  return enqueue(async () => {
    // Request khác xếp hàng trước có thể vừa tạo xong.
    const ready = await readCache(file);
    if (ready) return ready;

    const data = await create();
    try {
      await removeOldVersions(source);
      await fs.mkdir(path.dirname(file), { recursive: true });
      await fs.writeFile(`${file}.tmp`, data);
      await fs.rename(`${file}.tmp`, file);
    } catch (error) {
      console.warn("[document-pages] Không ghi được cache:", error);
    }
    return data;
  });
}

/** null nếu tài liệu không tồn tại hoặc không phải PDF. */
async function findSource(id: string): Promise<SourceDocument | null> {
  if (!/^\d{1,9}$/.test(id)) return null;
  const payload = await getPayloadClient();
  const doc = await payload.findByID({
    collection: "documents",
    id: Number(id),
    depth: 0,
    disableErrors: true,
  });
  if (!doc?.filename || !isViewableDocument({ mimeType: doc.mimeType ?? undefined })) return null;

  const { staticDir } = payload.collections.documents.config.upload;
  if (!staticDir) return null;
  return {
    filePath: path.join(staticDir, path.basename(doc.filename)),
    cacheDir: path.join(CACHE_ROOT, id),
    version: String(new Date(doc.updatedAt).getTime()),
  };
}

async function readManifest(source: SourceDocument): Promise<DocumentManifest> {
  const json = await cached(source, "manifest.json", () =>
    withPdf(source.filePath, async (pdf) => {
      const pages = Array.from({ length: pdf.getPageCount() }, (_, index) => {
        const { originalWidth, originalHeight } = pdf.getPage(index).getOriginalSize();
        return { width: Math.round(originalWidth), height: Math.round(originalHeight) };
      });
      const manifest: DocumentManifest = { version: source.version, pages };
      return Buffer.from(JSON.stringify(manifest));
    }),
  );
  return JSON.parse(json.toString("utf8")) as DocumentManifest;
}

export async function getDocumentManifest(id: string): Promise<DocumentManifest | null> {
  const source = await findSource(id);
  return source && readManifest(source);
}

/** Ảnh WebP của trang thứ `pageNumber` (tính từ 1), null nếu không có trang đó. */
export async function getDocumentPageImage(
  id: string,
  pageNumber: number,
): Promise<{ image: Buffer; version: string } | null> {
  const source = await findSource(id);
  if (!source) return null;
  const size = (await readManifest(source)).pages[pageNumber - 1];
  if (!size) return null;

  const image = await cached(source, `${pageNumber}.webp`, () =>
    withPdf(source.filePath, async (pdf) => {
      const { data } = await pdf.getPage(pageNumber - 1).render({
        scale: Math.min(MAX_WIDTH / size.width, MAX_HEIGHT / size.height),
        renderFormFields: true,
        render: ({ data: pixels, width, height }) =>
          sharp(pixels, { raw: { width, height, channels: 4 } })
            .flatten({ background: "#ffffff" })
            .webp({ quality: 82 })
            .toBuffer(),
      });
      return Buffer.from(data);
    }),
  );
  return { image, version: source.version };
}
