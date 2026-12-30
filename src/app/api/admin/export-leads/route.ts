import { NextRequest, NextResponse } from "next/server";
import { APIError } from "payload";
import { mergeListSearchAndWhere } from "payload/shared";

import { isAdminRequest } from "@/lib/is-admin-request";
import { buildLeadsWorkbook } from "@/lib/leads-export/build-leads-workbook";
import { ExportFilterError, parseExportFilters } from "@/lib/leads-export/parse-export-filters";
import { getPayloadClient } from "@/lib/payload-client";

export const runtime = "nodejs";

const fail = (error: string, status: number) => NextResponse.json({ ok: false, error }, { status });

/** YYYYMMDD theo giờ Việt Nam. */
const today = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh" }).format(new Date()).replaceAll("-", "");

/**
 * GET /api/admin/export-leads?from&to&status&search&where
 * Tải danh sách liên hệ dạng .xlsx, mới nhất trước. Chỉ admin (file chứa thông tin cá nhân của khách).
 */
export async function GET(req: NextRequest) {
  if (!(await isAdminRequest(req))) return fail("Cần đăng nhập admin để xuất danh sách liên hệ.", 401);
  try {
    const params = req.nextUrl.searchParams;
    const payload = await getPayloadClient();
    const { docs } = await payload.find({
      collection: "leads",
      depth: 0,
      pagination: false,
      sort: "-createdAt",
      // Tìm theo đúng các cột mà ô tìm kiếm của danh sách đang dùng.
      where: mergeListSearchAndWhere({
        collectionConfig: payload.collections.leads.config,
        search: params.get("search") ?? "",
        where: { and: parseExportFilters(params) },
      }),
    });
    if (!docs.length) return fail("Không có liên hệ nào khớp bộ lọc.", 404);

    return new NextResponse(new Uint8Array(buildLeadsWorkbook(docs)), {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="lien-he-khach-hang-${today()}.xlsx"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    if (error instanceof ExportFilterError) return fail(error.message, 400);
    // Payload từ chối điều kiện lọc (trường không tồn tại...).
    if (error instanceof APIError && error.status === 400) return fail("Bộ lọc của danh sách không hợp lệ.", 400);
    console.error("[export-leads] Không xuất được file:", error);
    return fail("Không xuất được file Excel. Vui lòng thử lại.", 500);
  }
}
