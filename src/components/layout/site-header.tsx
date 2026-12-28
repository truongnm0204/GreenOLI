"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, X } from "lucide-react";
import { ProductSearchField } from "@/components/shop/product-search-field";
import { Button } from "@/components/ui/button";
import { NAV_ITEMS } from "@/data/site-config";
import { cn } from "@/lib/cn";
import { isActivePath, type NavBrand, type NavCategory } from "./nav-types";
import { ProductsDropdown } from "./products-dropdown";
import { SiteMobileNav } from "./site-mobile-nav";
import { SiteTopbar } from "./site-topbar";

/** Chiều cao: mobile 68px; desktop 36px dải hotline + 76px menu (khớp padding của main). */
export function SiteHeader({
  categories,
  brands,
}: {
  categories: NavCategory[];
  brands: NavBrand[];
}) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [productsOpen, setProductsOpen] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    setMobileOpen(false);
    setProductsOpen(false);
  }, [pathname]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b bg-surface transition-[border-color,box-shadow] duration-300",
        scrolled ? "border-border-soft shadow-ambient-lg" : "border-transparent",
      )}
    >
      <SiteTopbar />

      <div className="container-page flex min-h-[67px] items-center justify-between lg:min-h-[75px]">
        <Link href="/" className="flex items-center">
          <Image
            src="/logo.svg"
            alt="Oli Xanh Logo"
            width={240}
            height={84}
            className="h-auto w-36 object-contain lg:w-40"
            priority
          />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Chính">
          {NAV_ITEMS.map((item) => {
            const isActive = isActivePath(pathname, item.href);
            return (
              <div
                key={item.href}
                className="relative"
                onMouseEnter={() => setProductsOpen(Boolean(item.hasDropdown))}
                onMouseLeave={() => setProductsOpen(false)}
              >
                <Link
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-1 rounded-full px-4 py-2 text-sm font-semibold transition-colors",
                    isActive
                      ? "bg-primary/10 text-primary-dark"
                      : "text-text-primary hover:bg-primary/5 hover:text-primary-dark",
                  )}
                >
                  {item.label}
                  {item.hasDropdown ? <ChevronDown className="size-4" aria-hidden /> : null}
                </Link>
                {item.hasDropdown && productsOpen ? (
                  <ProductsDropdown categories={categories} brands={brands} />
                ) : null}
              </div>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <ProductSearchField size="sm" className="w-52 xl:w-64" id="header-product-search" />
          <Button href="/lien-he" size="sm">
            Liên hệ ngay
          </Button>
        </div>

        <button
          type="button"
          aria-label={mobileOpen ? "Đóng menu" : "Mở menu"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
          onClick={() => setMobileOpen((v) => !v)}
          className="grid size-11 place-items-center rounded-button hover:bg-surface-container-low lg:hidden"
        >
          {mobileOpen ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>

      {mobileOpen ? (
        <SiteMobileNav pathname={pathname} categories={categories} brands={brands} />
      ) : null}
    </header>
  );
}
