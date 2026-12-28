import { cache } from "react";

import { getPayloadClient } from "@/lib/payload-client";
import {
  DEFAULT_SITE_THEME,
  isSiteTheme,
  type SiteTheme,
} from "@/lib/site-theme-options";

/**
 * Giao diện admin đang chọn. `cache` gộp các lần gọi trong cùng một request.
 * Lỗi đọc (vd. chưa chạy migration) → dùng giao diện mặc định, không làm sập trang.
 */
export const getActiveTheme = cache(async (): Promise<SiteTheme> => {
  try {
    const payload = await getPayloadClient();
    const { activeTheme } = await payload.findGlobal({
      slug: "site-settings",
      depth: 0,
    });
    return isSiteTheme(activeTheme) ? activeTheme : DEFAULT_SITE_THEME;
  } catch (err) {
    console.error("[getActiveTheme] dùng giao diện mặc định:", err);
    return DEFAULT_SITE_THEME;
  }
});
