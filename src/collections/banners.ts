import type { CollectionConfig, DateFieldValidation, TextFieldSingleValidation } from "payload";
import { BANNER_THEMES, usesGoatScene } from "../lib/banner-options.ts";
import { mediaUploadField } from "./fields/media-upload-field";

type BannerFormData = Parameters<typeof usesGoatScene>[0] & { startDate?: string | null };

/** Link nội bộ (/cua-hang) hoặc link đầy đủ; chặn javascript: và //domain. */
const LINK_PATTERN = /^(\/(?!\/)|#|https?:\/\/|tel:|mailto:)\S*$/i;

/** Nút có chữ thì phải có link hợp lệ (và ngược lại chữ trống thì nút không hiện). */
const validateLink =
  (labelField: string): TextFieldSingleValidation =>
  (value, { siblingData }) => {
    const label = (siblingData as Record<string, unknown>)[labelField];
    if (!value) return label ? "Nhập link cho nút, ví dụ /cua-hang" : true;
    return LINK_PATTERN.test(value) || "Link phải bắt đầu bằng / hoặc https:// (ví dụ /cua-hang)";
  };

const validateEndDate: DateFieldValidation = (value, { siblingData }) => {
  const { startDate } = siblingData as BannerFormData;
  if (!value || !startDate) return true;
  return new Date(value) > new Date(startDate) || "Ngày kết thúc phải sau ngày bắt đầu";
};

const DATE_PICKER = { pickerAppearance: "dayAndTime", displayFormat: "dd/MM/yyyy HH:mm" } as const;

/**
 * Collection banners: slide đầu trang chủ của cả hai giao diện. Thứ tự hiển thị = thứ tự kéo thả
 * trong danh sách. Site đọc qua src/data/banners.ts.
 */
export const Banners: CollectionConfig = {
  slug: "banners",
  labels: {
    singular: "Banner",
    plural: "Banner",
  },
  // Khách không đọc qua API được: có thể chứa banner đang ẩn hoặc chưa tới ngày.
  access: {
    read: ({ req }) => Boolean(req.user),
  },
  orderable: true,
  admin: {
    group: "Giao diện",
    useAsTitle: "title",
    defaultColumns: ["title", "image", "theme", "isActive", "startDate", "endDate"],
    description:
      "Slide đầu trang chủ. Kéo biểu tượng ở đầu dòng để đổi thứ tự. Nếu không có banner nào đang hiện, trang chủ dùng banner có sẵn.",
  },
  fields: [
    {
      name: "isActive",
      type: "checkbox",
      label: "Hiện trên trang chủ",
      defaultValue: true,
      admin: { position: "sidebar" },
    },
    {
      name: "theme",
      type: "select",
      label: "Dùng cho giao diện",
      required: true,
      defaultValue: "all",
      options: BANNER_THEMES.map(({ value, label }) => ({ value, label })),
      admin: {
        position: "sidebar",
        description: "Giao diện đang dùng chọn ở Hệ thống > Giao diện website.",
      },
    },
    {
      name: "startDate",
      type: "date",
      label: "Bắt đầu hiện",
      admin: {
        position: "sidebar",
        date: DATE_PICKER,
        description: "Để trống: hiện ngay.",
      },
    },
    {
      name: "endDate",
      type: "date",
      label: "Kết thúc",
      validate: validateEndDate,
      admin: {
        position: "sidebar",
        date: DATE_PICKER,
        description: "Để trống: không hết hạn. Giờ bắt đầu/kết thúc có thể trễ vài phút.",
      },
    },
    {
      name: "background",
      type: "select",
      label: "Hình nền",
      required: true,
      defaultValue: "image",
      options: [
        { value: "image", label: "Ảnh tải lên" },
        { value: "goat", label: "Cảnh dê vàng chuyển động" },
      ],
      admin: {
        condition: (data) => data?.theme === "tet",
        description: "Cảnh dê vàng chỉ có ở giao diện Tết.",
      },
    },
    mediaUploadField({
      name: "image",
      label: "Ảnh máy tính",
      required: true,
      admin: {
        condition: (data) => !usesGoatScene(data as BannerFormData),
        description: "Ảnh ngang, nên từ 1920 × 800 px. Giao diện Tết đặt ảnh ở nửa phải, chữ bên trái.",
      },
    }),
    mediaUploadField({
      name: "mobileImage",
      label: "Ảnh điện thoại (không bắt buộc)",
      admin: {
        condition: (data) => !usesGoatScene(data as BannerFormData),
        description: "Nên khoảng 1000 × 1000 px. Để trống: dùng ảnh máy tính.",
      },
    }),
    {
      name: "eyebrow",
      type: "text",
      label: "Dòng chữ nhỏ phía trên",
      maxLength: 40,
    },
    { name: "title", type: "text", label: "Tiêu đề", required: true, maxLength: 80 },
    { name: "description", type: "textarea", label: "Mô tả ngắn", maxLength: 140 },
    {
      type: "row",
      fields: [
        { name: "buttonLabel", type: "text", label: "Chữ trên nút chính", maxLength: 30 },
        {
          name: "buttonLink",
          type: "text",
          label: "Link nút chính",
          validate: validateLink("buttonLabel"),
          admin: { placeholder: "/cua-hang" },
        },
      ],
    },
    {
      type: "row",
      fields: [
        { name: "secondButtonLabel", type: "text", label: "Chữ trên nút phụ", maxLength: 30 },
        {
          name: "secondButtonLink",
          type: "text",
          label: "Link nút phụ",
          validate: validateLink("secondButtonLabel"),
          admin: { placeholder: "/lien-he" },
        },
      ],
    },
  ],
};
