import { NextRequest, NextResponse } from "next/server";

import { getPayloadClient } from "@/lib/payload-client";
import { appendChunk, takeUpload } from "@/lib/product-import/chunked-upload";
import { emptyImageSource, zipImageSource, type ImageSource } from "@/lib/product-import/image-source";
import { importProductsFromExcel } from "@/lib/product-import/import-products";
import { CHUNK_BYTES, MAX_EXCEL_MB } from "@/lib/product-import/limits";

export const runtime = "nodejs";
export const maxDuration = 600;

const MB = 1024 * 1024;
const fail = (error: string, status: number) => NextResponse.json({ ok: false, error }, { status });

/** Chỉ cho một lần nhập chạy tại một thời điểm (app chạy một tiến trình). */
let running = false;

const isAdmin = async (req: NextRequest) => {
  const payload = await getPayloadClient();
  const { user } = await payload.auth({ headers: req.headers });
  return user?.collection === "users";
};

/** .xlsx và .zip đều bắt đầu bằng chữ ký ZIP "PK\x03\x04". */
const hasZipSignature = (buffer: Buffer) => buffer.length > 4 && buffer.readUInt32BE(0) === 0x504b0304;

async function readExcel(value: FormDataEntryValue | null) {
  if (!(value instanceof File) || value.size === 0) throw new Error("Chưa chọn file Excel (.xlsx).");
  if (!value.name.toLowerCase().endsWith(".xlsx")) throw new Error(`File "${value.name}" phải có đuôi .xlsx.`);
  if (value.size > MAX_EXCEL_MB * MB) throw new Error(`File "${value.name}" vượt quá ${MAX_EXCEL_MB} MB.`);
  const buffer = Buffer.from(await value.arrayBuffer());
  if (!hasZipSignature(buffer)) throw new Error(`File "${value.name}" không đúng định dạng .xlsx.`);
  return buffer;
}

async function readImages(uploadId: FormDataEntryValue | null): Promise<ImageSource> {
  if (typeof uploadId !== "string" || !uploadId) return emptyImageSource();
  const zip = await takeUpload(uploadId);
  if (!hasZipSignature(zip)) throw new Error("File ảnh không đúng định dạng .zip.");
  return zipImageSource(zip);
}

/**
 * PUT /api/admin/import-products?id=<uuid>&offset=<byte>
 * Nhận từng phần của file ZIP ảnh (xem CHUNK_BYTES).
 */
export async function PUT(req: NextRequest) {
  if (!(await isAdmin(req))) return fail("Cần đăng nhập admin để nhập sản phẩm.", 401);
  const length = Number(req.headers.get("content-length"));
  const offset = Number(req.nextUrl.searchParams.get("offset"));
  if (!length || length > CHUNK_BYTES || !Number.isSafeInteger(offset) || offset < 0) {
    return fail("Phần file tải lên không hợp lệ.", 400);
  }
  try {
    await appendChunk(req.nextUrl.searchParams.get("id") ?? "", offset, Buffer.from(await req.arrayBuffer()));
    return NextResponse.json({ ok: true });
  } catch (error) {
    return fail(error instanceof Error ? error.message : "Không tải được file ZIP.", 400);
  }
}

/**
 * POST /api/admin/import-products (multipart: excel, imagesId?, dryRun)
 * Trả về NDJSON: nhiều dòng {type:"progress"} rồi một dòng {type:"result"} hoặc {type:"error"}.
 * Stream để giữ kết nối qua proxy khi nhập lâu.
 */
export async function POST(req: NextRequest) {
  if (!(await isAdmin(req))) return fail("Cần đăng nhập admin để nhập sản phẩm.", 401);

  const length = Number(req.headers.get("content-length"));
  if (!length) return fail("Thiếu dung lượng file tải lên.", 411);
  // Chừa 1 MB cho phần bọc multipart.
  if (length > (MAX_EXCEL_MB + 1) * MB) return fail(`File Excel vượt quá ${MAX_EXCEL_MB} MB.`, 413);
  if (running) return fail("Đang có một lần nhập khác chạy, vui lòng đợi xong rồi thử lại.", 409);

  running = true;
  let excel: Buffer;
  let images: ImageSource;
  let dryRun: boolean;
  try {
    const form = await req.formData();
    excel = await readExcel(form.get("excel"));
    images = await readImages(form.get("imagesId"));
    dryRun = form.get("dryRun") !== "false";
  } catch (error) {
    running = false;
    return fail(error instanceof Error ? error.message : "File tải lên không hợp lệ.", 400);
  }

  const payload = await getPayloadClient();
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: object) => {
        try {
          controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
        } catch {
          // Trình duyệt đã đóng kết nối: vẫn nhập tiếp cho xong, không để dữ liệu dở dang.
        }
      };
      try {
        const result = await importProductsFromExcel({
          payload,
          excel,
          images,
          dryRun,
          onProgress: (message) => send({ type: "progress", message }),
        });
        send({ type: "result", result });
      } catch (error) {
        payload.logger.error({ err: error, msg: "[import-products] thất bại" });
        send({ type: "error", error: "Không đọc được file Excel hoặc hệ thống gặp lỗi. Xem log máy chủ để biết chi tiết." });
      } finally {
        running = false;
        try {
          controller.close();
        } catch {
          // Kết nối đã đóng.
        }
      }
    },
  });
  return new Response(stream, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" },
  });
}
