import { ProductGrid } from "@/components/shop/product-grid";
import { SectionHeader } from "@/components/ui/section-header";
import { getAllCategories } from "@/data/categories";
import { getFeaturedProducts } from "@/data/products";

export async function FeaturedProductsSection() {
  const [products, categories] = await Promise.all([
    getFeaturedProducts(8),
    getAllCategories(),
  ]);
  if (products.length === 0) return null;

  return (
    <section id="san-pham-noi-bat" className="container-page scroll-mt-28 pt-12 md:pt-16">
      <SectionHeader title="Sản phẩm nổi bật" link={{ href: "/cua-hang", label: "Xem cửa hàng" }} />
      <ProductGrid
        products={products}
        columns={4}
        categoryLabels={Object.fromEntries(
          categories.map((c) => [c.slug, c.shortName ?? c.name]),
        )}
      />
    </section>
  );
}
