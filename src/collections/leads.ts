import type { CollectionConfig } from "payload";

/**
 * Collection leads: liên hệ từ contact form (phase 04 nối vào).
 * Bảo mật: public KHÔNG đọc được (chỉ admin authenticated). Form gửi qua /api/contact (Local API);
 * REST/GraphQL không cho khách tạo trực tiếp vì sẽ né honeypot và rate limit.
 */
export const Leads: CollectionConfig = {
  slug: "leads",
  labels: {
    singular: "Liên hệ",
    plural: "Liên hệ (Leads)",
  },
  access: {
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
    create: ({ req }) => Boolean(req.user),
  },
  admin: {
    group: "Hệ thống",
    useAsTitle: "fullName",
    defaultColumns: ["fullName", "email", "phone", "subject", "status", "createdAt"],
    description: "Form liên hệ từ website. Chỉ admin xem/sửa/xóa.",
  },
  fields: [
    { name: "fullName", type: "text", required: true, label: "Họ tên" },
    { name: "email", type: "email", required: true, label: "Email" },
    { name: "phone", type: "text", required: true, label: "Số điện thoại" },
    { name: "subject", type: "text", label: "Tiêu đề" },
    { name: "message", type: "textarea", required: true, label: "Nội dung" },
    {
      name: "status",
      type: "select",
      required: true,
      defaultValue: "new",
      label: "Trạng thái",
      options: [
        { label: "Mới", value: "new" },
        { label: "Đã liên hệ", value: "contacted" },
        { label: "Đã đóng", value: "closed" },
      ],
    },
  ],
  timestamps: true,
};
