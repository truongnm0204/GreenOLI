import ShopPage, { generateMetadata as shopMetadata } from "../page";

/**
 * Bản tĩnh (ISR) của /cua-hang khi URL không có bộ lọc. Middleware rewrite vào đây;
 * trang gốc đọc searchParams nên Next buộc phải render lại ở mỗi lượt xem.
 */
export const revalidate = 300;

const noFilters = { searchParams: Promise.resolve({}) };

export const generateMetadata = () => shopMetadata(noFilters);

export default function UnfilteredShopPage() {
  return ShopPage(noFilters);
}
