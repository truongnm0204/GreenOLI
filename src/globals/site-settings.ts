import type { GlobalAfterChangeHook, GlobalConfig } from "payload";

import { SITE_THEMES } from "../lib/site-theme-options.ts";

/**
 * Xóa cache ISR của toàn site để giao diện mới hiện ngay, không chờ 5 phút.
 * Import động: file config này còn chạy trong Payload CLI (migrate, seed) —
 * nơi không có ngữ cảnh request của Next.
 */
const revalidateSite: GlobalAfterChangeHook = async ({ doc, req }) => {
  try {
    const { revalidatePath } = await import("next/cache.js");
    revalidatePath("/", "layout");
  } catch (err) {
    req.payload.logger.warn({ err }, "Không xóa được cache sau khi đổi giao diện");
  }
  return doc;
};

/** Global site-settings: cấu hình chung của website, hiện có giao diện đang dùng. */
export const SiteSettings: GlobalConfig = {
  slug: "site-settings",
  label: "Giao diện website",
  access: {
    read: () => true,
    update: ({ req }) => Boolean(req.user),
  },
  admin: {
    group: "Hệ thống",
    description: "Chọn giao diện hiển thị cho khách. Có hiệu lực ngay sau khi lưu.",
  },
  hooks: { afterChange: [revalidateSite] },
  fields: [
    {
      name: "activeTheme",
      type: "select",
      label: "Giao diện đang dùng",
      required: true,
      defaultValue: "default",
      options: SITE_THEMES.map(({ value, label }) => ({ value, label })),
      admin: {
        description:
          "Mặc định: giao diện thường ngày. Tết: giao diện xuân Đinh Mùi 2027.",
      },
    },
  ],
};
