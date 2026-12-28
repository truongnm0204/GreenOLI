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
  className?: string;
};

export function ProductGrid({
  products,
  categoryLabel,
  categoryLabels,
  emptyMessage = "Chưa có sản phẩm trong danh mục này.",
  className,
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
        "grid gap-5 sm:grid-cols-2 lg:grid-cols-3 tet:grid-cols-2 tet:gap-3 tet:sm:gap-5 tet:lg:grid-cols-3",
        className,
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
