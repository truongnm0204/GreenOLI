import { parseShopQuery, serializeShopQuery, shopQueryToSerializeInput } from "@/lib/shop-query";

/** Dài hơn mức này không ai gõ tay: render theo request, không tạo trang ISR. */
const MAX_FILTERS_LENGTH = 300;

/**
 * Gói bộ lọc trên URL thành một đoạn đường dẫn để trang danh sách dùng được ISR.
 * Tham số lạ (utm_*, fbclid...) bị bỏ, thứ tự được chuẩn hóa nên cùng bộ lọc luôn trúng cùng cache.
 * Trả "" khi không có bộ lọc, null khi quá dài.
 */
export function encodeListingFilters(searchParams: URLSearchParams): string | null {
  const query = serializeShopQuery(shopQueryToSerializeInput(parseShopQuery(searchParams)));
  if (query.length > MAX_FILTERS_LENGTH) return null;
  // URLSearchParams chỉ trả ký tự ASCII nên btoa an toàn; base64url tránh bị mã hóa % hai lần.
  return btoa(query).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Ngược lại của encodeListingFilters; chuỗi hỏng -> không có bộ lọc. */
export function decodeListingFilters(filters: string): Record<string, string> {
  try {
    return Object.fromEntries(new URLSearchParams(atob(filters.replace(/-/g, "+").replace(/_/g, "/"))));
  } catch {
    return {};
  }
}
