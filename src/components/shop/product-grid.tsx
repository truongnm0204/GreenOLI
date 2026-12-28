import { ProductCard } from "@/components/shop/product-card";
import type { Product } from "@/types/product";
import { cn } from "@/lib/cn";

type Props = {
  products: Product[];
  /** Nhãn danh mục chung cho mọi card (khi cả lưới cùng 1 danh mục). */
  categoryLabel?: string;
  /** Map slug danh mục → nhãn hiển thị (khi lưới trộn nhiều danh mục). */
  categoryLabels?: Record<string, string>;
  /** Tuỳ chỉnh thông báo khi lưới trống (catalog / tìm kiếm). */
  emptyMessage?: string;
  /** Số cột trên desktop (mobile luôn 2 cột). */
  columns?: 3 | 4;
};

export function ProductGrid({
  products,
  categoryLabel,
  categoryLabels,
  emptyMessage = "Chưa có sản phẩm trong danh mục này.",
  columns = 3,
}: Props) {
  if (products.length === 0) {
    return (
      <div className="rounded-card border border-dashed border-border-soft p-10 text-center text-text-muted">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "grid grid-cols-2 gap-3 sm:gap-5",
        columns === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3",
      )}
    >
      {products.map((p) => (
        <ProductCard
          key={p.slug}
          product={p}
          categoryLabel={categoryLabel ?? categoryLabels?.[p.category]}
        />
      ))}
    </div>
  );
}
