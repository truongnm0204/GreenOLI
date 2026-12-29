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

/** Global site-settings: cấu hình chung của website: giao diện đang dùng và hiệu ứng Tết. */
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
    {
      type: "collapsible",
      label: "Hiệu ứng của giao diện Tết",
      admin: {
        description:
          "Chỉ hiện khi đang dùng giao diện Tết. Thiết bị bật chế độ giảm chuyển động sẽ thấy bản nhẹ: ít cánh hoa, chậm và thưa hơn.",
      },
      fields: [
        {
          name: "peachPetals",
          type: "checkbox",
          label: "Cánh hoa đào rơi (toàn trang)",
          defaultValue: true,
        },
        {
          name: "fireworks",
          type: "checkbox",
          label: "Pháo hoa (banner trang chủ)",
          defaultValue: true,
        },
      ],
    },
  ],
};
