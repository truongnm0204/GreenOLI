import { CategoryGrid } from "@/components/shop/category-grid";
import { SectionHeader } from "@/components/ui/section-header";
import { getAllCategories } from "@/data/categories";

export async function CategoryShowcase() {
  const categories = await getAllCategories();
  if (categories.length === 0) return null;

  return (
    <section className="container-page pt-8 md:pt-12">
      <SectionHeader title="Danh mục sản phẩm" link={{ href: "/cua-hang", label: "Xem tất cả" }} />
      <CategoryGrid categories={categories} />
    </section>
  );
}
