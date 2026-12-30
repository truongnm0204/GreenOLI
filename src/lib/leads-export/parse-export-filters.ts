import type { Where } from "payload";

import { LEAD_STATUS_OPTIONS } from "@/lib/lead-status";

const DAY_MS = 86_400_000;

/** Bộ lọc gửi lên không hợp lệ; message hiện thẳng cho admin. */
export class ExportFilterError extends Error {}

/** 0 giờ ngày YYYY-MM-DD theo giờ Việt Nam. */
function startOfDay(value: string) {
  const date = new Date(`${value}T00:00:00+07:00`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(date.getTime())) {
    throw new ExportFilterError("Ngày lọc không hợp lệ.");
  }
  return date;
}

/** Bộ lọc đang bật trên danh sách, gửi lên dạng JSON của Payload `where`. */
function parseListWhere(value: string): Where {
  try {
    const where: unknown = JSON.parse(value);
    if (where && typeof where === "object" && !Array.isArray(where)) return where as Where;
  } catch {
    // Báo lỗi chung bên dưới.
  }
  throw new ExportFilterError("Bộ lọc của danh sách không hợp lệ.");
}

/**
 * Đổi query string thành các điều kiện `where`; không có tham số nào thì lấy tất cả.
 * from, to: YYYY-MM-DD, tính cả hai đầu. where: bộ lọc của danh sách.
 */
export function parseExportFilters(params: URLSearchParams): Where[] {
  const conditions: Where[] = [];
  const from = params.get("from");
  const to = params.get("to");
  const status = params.get("status");
  const where = params.get("where");

  if (from && to && from > to) throw new ExportFilterError('"Từ ngày" phải trước hoặc bằng "Đến ngày".');
  if (from) conditions.push({ createdAt: { greater_than_equal: startOfDay(from).toISOString() } });
  if (to) {
    conditions.push({ createdAt: { less_than: new Date(startOfDay(to).getTime() + DAY_MS).toISOString() } });
  }
  if (status) {
    if (!LEAD_STATUS_OPTIONS.some((option) => option.value === status)) {
      throw new ExportFilterError("Trạng thái lọc không hợp lệ.");
    }
    conditions.push({ status: { equals: status } });
  }
  if (where) conditions.push(parseListWhere(where));
  return conditions;
}
