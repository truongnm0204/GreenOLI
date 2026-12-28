/** Danh sách giao diện — dùng chung cho Payload (select) và storefront. */
export const SITE_THEMES = [
  { value: "default", label: "Mặc định", browserColor: "#80bc00" },
  { value: "tet", label: "Tết", browserColor: "#073d32" },
] as const;

export type SiteTheme = (typeof SITE_THEMES)[number]["value"];

export const DEFAULT_SITE_THEME: SiteTheme = "default";

export function isSiteTheme(value: unknown): value is SiteTheme {
  return SITE_THEMES.some((theme) => theme.value === value);
}
