import Link from "next/link";
import { PhoneCall } from "lucide-react";
import { ProductSearchField } from "@/components/shop/product-search-field";
import { Button } from "@/components/ui/button";
import { NAV_ITEMS } from "@/data/site-config";
import { cn } from "@/lib/cn";
import { HotlineLinks } from "./hotline-links";
import { isActivePath, type NavBrand, type NavCategory } from "./nav-types";

function LinkGroup({
  title,
  links,
}: {
  title: string;
  links: Array<{ href: string; label: string }>;
}) {
  if (links.length === 0) return null;
  return (
    <div className="mt-2 border-t border-border-soft pt-4">
      <p className="px-4 py-1 text-sm font-semibold text-primary-dark">{title}</p>
      {links.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          className="block rounded-button px-4 py-2.5 text-sm text-text-primary hover:bg-surface-container-low"
        >
          {label}
        </Link>
      ))}
    </div>
  );
}

/** Menu trượt trên mobile. */
export function SiteMobileNav({
  pathname,
  categories,
  brands,
}: {
  pathname: string;
  categories: NavCategory[];
  brands: NavBrand[];
}) {
  return (
    <div
      id="mobile-nav"
      className="max-h-[calc(100dvh-68px)] animate-fade-up overflow-y-auto overscroll-contain border-t border-border-soft lg:hidden"
      style={{ animationDuration: "200ms" }}
    >
      <nav className="container-page flex flex-col gap-1 py-3" aria-label="Mobile">
        <ProductSearchField className="mb-2" id="header-product-search-mobile" />
        <div className="mb-2 flex items-center gap-2.5 rounded-xl border border-primary/15 bg-primary/5 p-2.5 text-primary-dark">
          <PhoneCall className="size-4 shrink-0 animate-phone-ring" aria-hidden />
          <span className="text-xs">Hotline</span>
          <span className="flex flex-wrap gap-1.5 text-sm font-bold">
            <HotlineLinks source="mobile-drawer" />
          </span>
        </div>
        {NAV_ITEMS.map((item) => {
          const isActive = isActivePath(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "rounded-button px-4 py-3 text-base font-medium",
                isActive
                  ? "bg-primary/10 text-primary-dark"
                  : "text-text-primary hover:bg-surface-container-low",
              )}
            >
              {item.label}
            </Link>
          );
        })}
        <LinkGroup
          title="Mục đích sử dụng"
          links={categories.map((c) => ({ href: `/cua-hang/${c.slug}`, label: c.name }))}
        />
        <LinkGroup
          title="Hãng sản xuất"
          links={brands.map((b) => ({ href: `/cua-hang/hang/${b.slug}`, label: b.name }))}
        />
        <Button href="/lien-he" className="mt-4">
          Liên hệ ngay
        </Button>
      </nav>
    </div>
  );
}
