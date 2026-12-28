import type { GlobalConfig } from "payload";
import { validateRecipients } from "@/lib/mail-recipients";

/**
 * Cài đặt mail: admin tự đổi email nhận thông báo lead, không cần sửa .env.
 * Tài khoản SMTP vẫn nằm trong env (không lưu mật khẩu vào DB).
 */
export const MailSettings: GlobalConfig = {
  slug: "mail-settings",
  label: "Cài đặt mail",
  access: {
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
  },
  admin: {
    group: "Hệ thống",
    description: "Email nhận thông báo khi khách gửi form tư vấn.",
  },
  fields: [
    {
      name: "adminRecipients",
      type: "textarea",
      label: "Email quản lý nhận thông báo",
      validate: validateRecipients,
      admin: {
        placeholder: "quanly@congty.vn, kinhdoanh@congty.vn",
        description:
          "Nhiều email cách nhau bằng dấu phẩy hoặc xuống dòng. Để trống thì dùng MAIL_ADMIN_TO trong file .env.",
      },
    },
  ],
};
