import { unstable_cache } from "next/cache";

/**
 * Cache dữ liệu CMS cho storefront. Lưu trong CMS sẽ xóa cache theo tag ngay
 * (src/lib/revalidate-content.ts); TTL chỉ là lưới an toàn cho thay đổi ngoài CMS (script, SQL).
 */

/** Tag = slug của collection có nội dung hiển thị trên site. */
export const CONTENT_TAGS = [
  "products",
  "categories",
  "brands",
  "articles",
  "services",
  "partners",
  "gallery",
  "banners",
] as const;

export type ContentTag = (typeof CONTENT_TAGS)[number];

const TTL_SECONDS = 300;

/**
 * Bọc hàm query bằng Next data cache. `name` phải là duy nhất; tham số của hàm tự vào khóa cache,
 * nên mọi giá trị ảnh hưởng kết quả phải truyền qua tham số.
 */
export const cachedQuery = <Args extends unknown[], Result>(
  name: string,
  tags: ContentTag[],
  query: (...args: Args) => Promise<Result>,
) => unstable_cache(query, [name], { tags, revalidate: TTL_SECONDS });
