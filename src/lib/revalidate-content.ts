import { revalidateTag } from "next/cache";
import { after } from "next/server";
import type { CollectionConfig } from "payload";
import { CONTENT_TAGS, type ContentTag } from "@/lib/data-cache";

/**
 * Collection thay đổi thì cache nào phải bỏ. Trang ISR tự nhận tag của dữ liệu nó dùng,
 * nên bỏ tag là đủ, không cần liệt kê đường dẫn.
 */
const TAGS_BY_COLLECTION: Record<string, readonly ContentTag[]> = {
  products: ["products"],
  // Sản phẩm mang theo slug danh mục/hãng và tên đơn vị.
  categories: ["categories", "products"],
  brands: ["brands", "products"],
  "packaging-units": ["products"],
  articles: ["articles"],
  services: ["services"],
  partners: ["partners"],
  gallery: ["gallery"],
  banners: ["banners"],
  // File có thể nằm ở bất kỳ nội dung nào.
  media: CONTENT_TAGS,
  documents: CONTENT_TAGS,
};

/**
 * Xóa cache sau khi response đóng. Gọi `revalidateTag` trực tiếp thì mất tác dụng khi nhập Excel:
 * route đó trả stream trước, dữ liệu ghi sau, lúc Next đã chốt danh sách tag cần xóa.
 */
function revalidate(tags: readonly ContentTag[]) {
  try {
    after(() => tags.forEach((tag) => revalidateTag(tag)));
  } catch {
    // Chạy ngoài Next (payload run / migrate / seed): không có cache để xóa.
  }
}

/** Gắn hook xóa cache vào collection có nội dung hiển thị trên site; giữ nguyên hook sẵn có. */
export function withContentRevalidation(collection: CollectionConfig): CollectionConfig {
  const tags = TAGS_BY_COLLECTION[collection.slug];
  if (!tags) return collection;

  return {
    ...collection,
    hooks: {
      ...collection.hooks,
      afterChange: [
        ...(collection.hooks?.afterChange ?? []),
        ({ doc, operation }) => {
          // File vừa tải lên chưa được nội dung nào dùng.
          if (!(collection.upload && operation === "create")) revalidate(tags);
          return doc;
        },
      ],
      afterDelete: [
        ...(collection.hooks?.afterDelete ?? []),
        ({ doc }) => {
          revalidate(tags);
          return doc;
        },
      ],
    },
  };
}
