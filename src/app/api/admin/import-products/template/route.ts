import fs from "node:fs/promises";
import path from "node:path";

import { NextRequest, NextResponse } from "next/server";

import { isAdminRequest } from "@/lib/is-admin-request";

export const runtime = "nodejs";

const FILE_NAME = "mau-nhap-san-pham.xlsx";
// Không đặt trong public/: file chứa toàn bộ dữ liệu sản phẩm, chỉ admin được tải.
const FILE_PATH = path.join(process.cwd(), "src/lib/product-import", FILE_NAME);

/** GET /api/admin/import-products/template — tải file Excel mẫu cho màn "Nhập từ Excel". */
export async function GET(req: NextRequest) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ ok: false, error: "Cần đăng nhập admin để tải file mẫu." }, { status: 401 });
  }
  try {
    return new NextResponse(new Uint8Array(await fs.readFile(FILE_PATH)), {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${FILE_NAME}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    console.error("[import-products] Không đọc được file mẫu:", error);
    return NextResponse.json({ ok: false, error: "Không đọc được file Excel mẫu." }, { status: 500 });
  }
}
