import { SITE_THEMES, type SiteTheme } from "./site-theme-options.ts";

/** Banner thuộc giao diện nào — dùng chung cho Payload (select) và storefront. */
export const BANNER_THEMES = [
  { value: "all", label: "Tất cả giao diện" },
  ...SITE_THEMES.map(({ value, label }) => ({ value, label })),
] as const;

export type BannerTheme = "all" | SiteTheme;

/** Cảnh dê vàng chỉ dựng được trong giao diện Tết; banner loại này không cần ảnh. */
export const usesGoatScene = (banner?: {
  theme?: string | null;
  background?: string | null;
}): boolean => banner?.theme === "tet" && banner.background === "goat";
