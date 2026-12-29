import { cache } from "react";

import { getPayloadClient } from "@/lib/payload-client";
import {
  DEFAULT_SITE_THEME,
  isSiteTheme,
  type SiteTheme,
} from "@/lib/site-theme-options";

interface SiteAppearance {
  theme: SiteTheme;
  /** Hiệu ứng chỉ bật khi đang dùng giao diện Tết. */
  peachPetals: boolean;
  fireworks: boolean;
}

/**
 * Giao diện và hiệu ứng admin đang chọn. `cache` gộp các lần gọi trong cùng một request.
 * Lỗi đọc (vd. chưa chạy migration) → dùng giao diện mặc định, không làm sập trang.
 */
export const getSiteAppearance = cache(async (): Promise<SiteAppearance> => {
  try {
    const payload = await getPayloadClient();
    const { activeTheme, peachPetals, fireworks } = await payload.findGlobal({
      slug: "site-settings",
      depth: 0,
    });
    const theme = isSiteTheme(activeTheme) ? activeTheme : DEFAULT_SITE_THEME;
    const isTet = theme === "tet";
    return {
      theme,
      peachPetals: isTet && peachPetals !== false,
      fireworks: isTet && fireworks !== false,
    };
  } catch (err) {
    console.error("[getSiteAppearance] dùng giao diện mặc định:", err);
    return { theme: DEFAULT_SITE_THEME, peachPetals: false, fireworks: false };
  }
});
