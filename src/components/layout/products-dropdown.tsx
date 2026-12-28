import Link from "next/link";
import type { NavBrand, NavCategory } from "./nav-types";

const LINK_CLASS =
  "flex flex-col gap-0.5 rounded-button px-3 py-2 transition-colors hover:bg-surface-light";

/** Bảng danh mục + hãng sản xuất mở từ tab "Sản phẩm" (desktop). */
export function ProductsDropdown({
  categories,
  brands,
}: {
  categories: NavCategory[];
  brands: NavBrand[];
}) {
  return (
    <div
      className="absolute left-1/2 top-full -translate-x-1/2 animate-fade-up pt-2"
      style={{ animationDuration: "180ms" }}
    >
      <div className="flex w-[800px] gap-6 rounded-card border border-border-soft bg-surface-container-lowest p-5 shadow-ambient-lg">
        <div className="flex-1">
          <p className="mb-3 px-3 text-sm font-semibold text-primary-dark">Mục đích sử dụng</p>
          <ul className="grid grid-cols-2 gap-1">
            {categories.map((cat) => (
              <li key={cat.slug}>
                <Link href={`/cua-hang/${cat.slug}`} className={LINK_CLASS}>
                  <span className="text-sm font-semibold text-text-primary">{cat.name}</span>
                  <span className="line-clamp-1 text-xs text-text-muted">{cat.tagline}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        {brands.length > 0 ? (
          <div className="w-[300px] border-l border-border-soft pl-6">
            <p className="mb-3 px-3 text-sm font-semibold text-primary-dark">Hãng sản xuất</p>
            <ul className="flex flex-col gap-1">
              {brands.map((b) => (
                <li key={b.slug}>
                  <Link href={`/cua-hang/hang/${b.slug}`} className={LINK_CLASS}>
                    <span className="text-sm font-semibold text-text-primary">{b.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </div>
  );
}
