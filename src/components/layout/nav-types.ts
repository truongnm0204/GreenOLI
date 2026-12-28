/** Danh mục tối giản truyền từ layout (server) xuống header (client). */
export type NavCategory = {
  slug: string;
  name: string;
  shortName?: string;
  tagline: string;
};

export type NavBrand = {
  slug: string;
  name: string;
};

export function isActivePath(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}
