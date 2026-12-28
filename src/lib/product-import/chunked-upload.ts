import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { MAX_ZIP_MB } from "./limits.ts";

const UPLOAD_DIR = path.join(os.tmpdir(), "greenoli-product-import");
const UUID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const STALE_MS = 24 * 60 * 60 * 1000;

function uploadPath(id: string) {
  if (!UUID.test(id)) throw new Error("Mã tải lên không hợp lệ.");
  return path.join(UPLOAD_DIR, `${id}.zip`);
}

/** Dọn các file tải dở từ những lần nhập trước. */
async function removeStaleUploads() {
  for (const name of await fs.readdir(UPLOAD_DIR)) {
    const file = path.join(UPLOAD_DIR, name);
    const stat = await fs.stat(file).catch(() => null);
    if (stat && Date.now() - stat.mtimeMs > STALE_MS) await fs.rm(file, { force: true });
  }
}

/** Ghi nối một phần của file ZIP; các phần phải tới đúng thứ tự. */
export async function appendChunk(id: string, offset: number, chunk: Buffer) {
  const file = uploadPath(id);
  if (offset + chunk.length > MAX_ZIP_MB * 1024 * 1024) throw new Error(`File ZIP vượt quá ${MAX_ZIP_MB} MB.`);
  if (offset === 0) {
    await fs.mkdir(UPLOAD_DIR, { recursive: true });
    await removeStaleUploads();
  }
  const size = await fs.stat(file).then((stat) => stat.size, () => 0);
  if (size !== offset) throw new Error("Các phần của file ZIP tới sai thứ tự, hãy tải lại.");
  await fs.appendFile(file, chunk);
}

/** Đọc file ZIP đã tải đủ rồi xoá file tạm. */
export async function takeUpload(id: string) {
  const file = uploadPath(id);
  try {
    return await fs.readFile(file);
  } catch {
    throw new Error("Không tìm thấy file ZIP đã tải lên, hãy thử lại.");
  } finally {
    await fs.rm(file, { force: true });
  }
}
