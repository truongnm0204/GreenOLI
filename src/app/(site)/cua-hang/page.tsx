import Script from "next/script";
import type { Metadata } from "next";
import { ProductGrid } from "@/components/shop/product-grid";
import { ProductSearchField } from "@/components/shop/product-search-field";
import { CatalogResults } from "@/components/shop/catalog-results";
import { PageHeader } from "@/components/layout/page-header";
import { BrandGrid } from "@/components/shop/brand-grid";
import { CategoryGrid } from "@/components/shop/category-grid";
import { SectionHeader } from "@/components/ui/section-header";
import { ShopTabs } from "@/components/shop/shop-tabs";
import { getAllCategories } from "@/data/categories";
import { getAllBrands } from "@/data/brands";
import { findProducts, getFeaturedProducts } from "@/data/products";
import { buildMetadata } from "@/lib/seo";
import { breadcrumbSchema } from "@/lib/json-ld";
import {
  hasCatalogIntent,
  parseShopQuery,
} from "@/lib/shop-query";

// ISR: nội dung mới từ CMS hiện sau tối đa 5 phút, build không cần DB.
export const revalidate = 300;

type SearchParams = Record<string, string | string[] | undefined>;

const SHOP_DESCRIPTION =
  "Khám phá danh mục sản phẩm Oli Xanh: hóa chất và thiết bị kiểm soát côn trùng, mối, chuột từ các thương hiệu quốc tế. Tư vấn giải pháp an toàn, hướng tới tiêu chuẩn ESG.";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}): Promise<Metadata> {
  const sp = await searchParams;
  const query = parseShopQuery(sp);
  // URL tìm kiếm / filter thin → noindex, canonical về hub cửa hàng.
  const isSearchResult = Boolean(query.searchTerm);
  return buildMetadata({
    title: isSearchResult
      ? `Tìm kiếm: ${query.searchTerm}`
      : "Cửa Hàng – Toàn bộ sản phẩm Oli Xanh",
    description: SHOP_DESCRIPTION,
    path: "/cua-hang",
    noIndex: isSearchResult,
  });
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  const query = parseShopQuery(sp);
  const catalogMode = hasCatalogIntent(query);

  const [categories, brands] = await Promise.all([
    getAllCategories(),
    getAllBrands(),
  ]);

  const categoryLabels = Object.fromEntries(
    categories.map((c) => [c.slug, c.shortName ?? c.name]),
  );
  const brandLabels = Object.fromEntries(brands.map((b) => [b.slug, b.name]));

  const categoryOptions = categories.map((c) => ({
    slug: c.slug,
    label: c.shortName ?? c.name,
  }));
  const brandOptions = brands.map((b) => ({
    slug: b.slug,
    label: b.name,
  }));

  if (catalogMode) {
    const result = await findProducts({
      q: query.q,
      categorySlug: query.categorySlug,
      brandSlug: query.brandSlug,
      page: query.page,
      pageSize: query.pageSize,
      sort: query.sort,
    });

    const heading = query.searchTerm
      ? "Kết quả tìm kiếm"
      : "Sản phẩm";

    return (
      <>
        <PageHeader
          title="Cửa Hàng Oli Xanh"
          description="Tìm kiếm và lọc sản phẩm theo danh mục, hãng sản xuất."
          breadcrumb={[{ label: "Cửa hàng", href: "/cua-hang" }, { label: heading }]}
        />

        <section className="container-page py-8 md:py-12">
          <CatalogResults
            query={query}
            products={result.products}
            totalDocs={result.totalDocs}
            totalPages={result.totalPages}
            categories={categoryOptions}
            brands={brandOptions}
            categoryLabel={
              query.categorySlug
                ? categoryLabels[query.categorySlug]
                : undefined
            }
            brandLabel={
              query.brandSlug ? brandLabels[query.brandSlug] : undefined
            }
            categoryLabels={categoryLabels}
            heading={heading}
          />
        </section>

        <Script
          id="ld-shop-breadcrumb"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(
              breadcrumbSchema([
                { name: "Trang chủ", href: "/" },
                { name: "Cửa hàng", href: "/cua-hang" },
              ]),
            ),
          }}
        />
      </>
    );
  }

  const featured = await getFeaturedProducts(8);

  return (
    <>
      <PageHeader
        title="Cửa Hàng Oli Xanh"
        description="Toàn bộ sản phẩm chính hãng từ các thương hiệu hàng đầu thế giới."
        breadcrumb={[{ label: "Cửa hàng" }]}
      />

      <section className="container-page pt-6">
        <ProductSearchField
          placeholder="Nhập tên sản phẩm, mô tả hoặc thẻ…"
          ariaLabel="Tìm kiếm sản phẩm trong cửa hàng"
          id="shop-hub-search"
          className="max-w-xl"
        />
      </section>

      <section className="container-page pt-8 md:pt-12">
        <ShopTabs
          tabs={[
            { label: "Theo mục đích sử dụng", content: <CategoryGrid categories={categories} /> },
            { label: "Theo hãng", content: <BrandGrid brands={brands} /> },
          ]}
        />
      </section>

      <section className="container-page py-12 md:py-16">
        <SectionHeader title="Sản phẩm nổi bật" />
        <ProductGrid products={featured} columns={4} categoryLabels={categoryLabels} />
      </section>

      <Script
        id="ld-shop-breadcrumb"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbSchema([
              { name: "Trang chủ", href: "/" },
              { name: "Cửa hàng", href: "/cua-hang" },
            ]),
          ),
        }}
      />
    </>
  );
}
