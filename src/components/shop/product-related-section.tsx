import { ProductGrid } from "@/components/shop/product-grid";
import { SectionHeader } from "@/components/ui/section-header";
import type { Product } from "@/types/product";

type Props = {
  products: Product[];
  categoryLabel?: string;
  categorySlug?: string;
  /** true nếu ưu tiên cùng brand (copy khác một chút) */
  sameBrandHint?: boolean;
};

/**
 * Khối SP hay đi kèm / cùng danh mục — dưới trang chi tiết.
 */
export function ProductRelatedSection({
  products,
  categoryLabel,
  categorySlug,
  sameBrandHint,
}: Props) {
  if (!products.length) return null;

  const title = sameBrandHint
    ? "Sản phẩm cùng thương hiệu / hay đi kèm"
    : "Sản phẩm cùng danh mục";
  const subtitle = sameBrandHint
    ? "Gợi ý thêm từ cùng hãng hoặc cùng nhóm giải pháp"
    : categoryLabel
      ? `Xem thêm trong ${categoryLabel}`
      : "Có thể bạn quan tâm";

  return (
    <section
      id="lien-quan"
      className="scroll-mt-28 border-t border-border-soft/50 py-12 md:py-16"
    >
      <div className="container-page">
        <SectionHeader
          title={title}
          description={subtitle}
          link={
            categorySlug
              ? { href: `/cua-hang/${categorySlug}`, label: "Xem cả danh mục" }
              : { href: "/cua-hang", label: "Về cửa hàng" }
          }
        />
        <ProductGrid products={products} columns={4} categoryLabel={categoryLabel} />
      </div>
    </section>
  );
}
