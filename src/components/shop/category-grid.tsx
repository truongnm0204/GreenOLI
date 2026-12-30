import Image from "next/image";
import Link from "next/link";
import type { Category } from "@/types/category";
import { CategoryIcon } from "./category-icon";

/** Ảnh minh họa theo từ khóa trong slug danh mục CMS; không khớp → dùng icon của danh mục. */
const CATEGORY_ART: Array<[keyword: string, image: string]> = [
  ["muoi", "category-mosquito"],
  ["moi", "category-termite"],
  ["chuot", "category-rodent"],
  ["gian", "category-cockroach"],
  ["kien", "category-ant"],
  ["xua-duoi-ran", "category-snake"],
  ["dung-cu", "category-sprayer"],
  ["thiet-bi", "category-sprayer"],
  ["chuyen-dung", "category-chemical"],
];

/** Lưới danh mục cho trang chủ và cửa hàng. */
export function CategoryGrid({ categories }: { categories: Category[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
      {categories.map((category) => {
        const art = CATEGORY_ART.find(([key]) => category.slug.includes(key))?.[1];
        return (
          <li key={category.slug}>
            <Link
              href={`/cua-hang/${category.slug}`}
              className="group flex h-full flex-col items-center gap-2 rounded-[20px] border border-border-soft bg-[radial-gradient(ellipse_at_50%_30%,#fff,var(--color-surface))] px-3 pb-4 pt-4 text-center text-sm font-semibold text-primary-dark transition-transform duration-300 hover:-translate-y-1 md:pb-5 md:text-base"
            >
              <span className="grid h-20 place-items-center md:h-28">
                {art ? (
                  <Image
                    src={`/images/site/${art}.webp`}
                    alt=""
                    width={160}
                    height={160}
                    sizes="(max-width: 768px) 80px, 112px"
                    className="size-20 object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105 md:size-28"
                  />
                ) : (
                  <CategoryIcon
                    iconKey={category.iconKey}
                    className="size-12 text-primary md:size-16"
                    strokeWidth={1.1}
                  />
                )}
              </span>
              {category.name}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
