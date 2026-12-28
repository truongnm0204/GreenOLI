import Image from "next/image";
import Link from "next/link";
import * as Icons from "lucide-react";
import { ChevronRight, FileCheck2, Headset, ShieldCheck, Truck } from "lucide-react";
import { getAllCategories } from "@/data/categories";
import { getFeaturedProducts } from "@/data/products";
import { ProductCard } from "@/components/shop/product-card";

const BENEFITS = [
  { icon: ShieldCheck, label: "Sản phẩm chính hãng" },
  { icon: FileCheck2, label: "Đầy đủ chứng từ" },
  { icon: Truck, label: "Giao hàng toàn quốc" },
  { icon: Headset, label: "Hỗ trợ kỹ thuật" },
];

/** Ảnh minh họa theo từ khóa trong slug danh mục CMS; không khớp → dùng icon của danh mục. */
const CATEGORY_ART: Array<[keyword: string, image: string]> = [
  ["muoi", "category-mosquito"],
  ["moi", "category-termite"],
  ["chuot", "category-rodent"],
  ["gian", "category-cockroach"],
  ["dung-cu", "category-sprayer"],
  ["thiet-bi", "category-sprayer"],
  ["chuyen-dung", "category-chemical"],
];

const SECTORS = [
  { label: "Nhà máy", image: "sector-factory" },
  { label: "Khách sạn", image: "sector-hotel" },
  { label: "Nhà hàng", image: "sector-restaurant" },
  { label: "Kho xưởng", image: "sector-warehouse" },
];

function SectionHeading({
  title,
  link,
}: {
  title: string;
  link?: { href: string; label: string };
}) {
  return (
    <div className="mb-5 flex items-center justify-between gap-4 md:mb-7">
      <h2 className="section-title text-xl font-bold text-primary-dark md:text-3xl">{title}</h2>
      {link ? (
        <Link
          href={link.href}
          className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-primary hover:underline"
        >
          {link.label}
          <ChevronRight className="size-4" aria-hidden />
        </Link>
      ) : null}
    </div>
  );
}

export function TetBenefits() {
  return (
    <ul className="container-page grid grid-cols-2 gap-x-3 gap-y-3 border-b border-border-soft py-5 md:grid-cols-4 md:gap-0 md:divide-x md:divide-border-soft md:py-6">
      {BENEFITS.map(({ icon: Icon, label }) => (
        <li
          key={label}
          className="flex items-center gap-2 text-[13px] font-semibold text-primary-dark md:justify-center md:gap-3 md:text-base"
        >
          <Icon className="size-5 shrink-0 text-tertiary md:size-6" strokeWidth={1.6} aria-hidden />
          {label}
        </li>
      ))}
    </ul>
  );
}

export async function TetCategories() {
  const categories = await getAllCategories();
  if (categories.length === 0) return null;

  return (
    <section className="container-page pt-8 md:pt-12">
      <SectionHeading title="Danh mục sản phẩm" link={{ href: "/cua-hang", label: "Xem tất cả" }} />
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {categories.map((category) => {
          const art = CATEGORY_ART.find(([key]) => category.slug.includes(key))?.[1];
          const Icon =
            (Icons as unknown as Record<string, Icons.LucideIcon>)[category.iconKey] ??
            Icons.Leaf;
          return (
            <li key={category.slug}>
              <Link
                href={`/cua-hang/${category.slug}`}
                className="group flex h-full flex-col items-center gap-2 rounded-[20px] border border-border-soft bg-[radial-gradient(ellipse_at_50%_30%,#fff,#f6f5ea)] px-3 pb-4 pt-4 text-center text-sm font-semibold text-primary-dark transition-transform duration-300 hover:-translate-y-1 md:pb-5 md:text-base"
              >
                <span className="grid h-20 place-items-center md:h-28">
                  {art ? (
                    <Image
                      src={`/theme/tet/${art}.webp`}
                      alt=""
                      width={160}
                      height={160}
                      sizes="(max-width: 768px) 80px, 112px"
                      className="size-20 object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105 md:size-28"
                    />
                  ) : (
                    <Icon className="size-12 text-primary md:size-16" strokeWidth={1.1} aria-hidden />
                  )}
                </span>
                {category.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export async function TetFeaturedProducts() {
  const [products, categories] = await Promise.all([
    getFeaturedProducts(8),
    getAllCategories(),
  ]);
  if (products.length === 0) return null;
  const labels = new Map(categories.map((c) => [c.slug, c.shortName ?? c.name]));

  return (
    <section id="san-pham-noi-bat" className="container-page scroll-mt-28 pt-12 md:pt-16">
      <SectionHeading title="Sản phẩm nổi bật" link={{ href: "/cua-hang", label: "Xem cửa hàng" }} />
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {products.map((product) => (
          <ProductCard
            key={product.slug}
            product={product}
            categoryLabel={labels.get(product.category)}
          />
        ))}
      </div>
    </section>
  );
}

export function TetSectors() {
  return (
    <section className="container-page pt-12 md:pt-16">
      <SectionHeading title="Giải pháp theo ngành" link={{ href: "/lien-he", label: "Nhận tư vấn" }} />
      <ul className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
        {SECTORS.map(({ label, image }) => (
          <li key={image} className="group relative aspect-[1.08] overflow-hidden rounded-3xl">
            <Image
              src={`/theme/tet/${image}.webp`}
              alt=""
              fill
              sizes="(max-width: 1024px) 46vw, 22vw"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <span className="absolute inset-0 bg-gradient-to-t from-[#042e25e6] via-[#042e2533] to-transparent" />
            <span className="absolute inset-x-4 bottom-4 text-base font-bold text-white md:inset-x-6 md:bottom-6 md:text-xl">
              {label}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
