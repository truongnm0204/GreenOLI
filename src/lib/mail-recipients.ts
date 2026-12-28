import { z } from "zod";

const EmailSchema = z.string().email();
const MAX_RECIPIENTS = 10;

/** Tách chuỗi "a@x.vn, b@y.vn" (phẩy, chấm phẩy hoặc xuống dòng) thành danh sách email. */
export const parseRecipients = (value: string | null | undefined): string[] =>
  (value ?? "")
    .split(/[,;\n]/)
    .map((s) => s.trim())
    .filter(Boolean);

/** Validate cho field trong CMS. Để trống là hợp lệ (dùng MAIL_ADMIN_TO trong env). */
export const validateRecipients = (value: unknown): true | string => {
  const list = parseRecipients(typeof value === "string" ? value : "");
  if (list.length > MAX_RECIPIENTS) return `Tối đa ${MAX_RECIPIENTS} email.`;
  const invalid = list.find((email) => !EmailSchema.safeParse(email).success);
  return invalid ? `Email không hợp lệ: ${invalid}` : true;
};
