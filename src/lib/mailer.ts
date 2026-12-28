import nodemailer from "nodemailer";
import type { ContactValues } from "@/lib/contact-schema";
import { getPayloadClient } from "@/lib/payload-client";
import { parseRecipients } from "@/lib/mail-recipients";
import { adminLeadMail, customerConfirmationMail, type MailContent } from "@/lib/mail-templates";

/**
 * Gửi mail qua SMTP (Nodemailer), cấu hình bằng SMTP_* và MAIL_* trong env.
 * Tên cũ SMTP_FROM / LEAD_NOTIFY_EMAIL vẫn dùng được cho server đã cấu hình trước.
 */

const env = process.env;
const port = Number(env.SMTP_PORT) || 587;
const from = env.MAIL_FROM || env.SMTP_FROM || env.SMTP_USER;

const transporter = env.SMTP_HOST
  ? nodemailer.createTransport({
      host: env.SMTP_HOST,
      port,
      // 465 = TLS ngay từ đầu; 587/25 nâng cấp bằng STARTTLS.
      secure: port === 465,
      // SMTP thử nghiệm (maildev) không cần đăng nhập.
      auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASS } : undefined,
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
    })
  : null;

/** Email quản lý: ưu tiên giá trị trong CMS, trống thì lấy env. */
async function adminRecipients(): Promise<string[]> {
  try {
    const payload = await getPayloadClient();
    const settings = await payload.findGlobal({ slug: "mail-settings" });
    const fromCms = parseRecipients(settings.adminRecipients);
    if (fromCms.length) return fromCms;
  } catch (err) {
    console.error("[mailer] Không đọc được Cài đặt mail, dùng env:", err);
  }
  return parseRecipients(env.MAIL_ADMIN_TO || env.LEAD_NOTIFY_EMAIL);
}

/** Gửi một mail; lỗi chỉ ghi log để không ảnh hưởng mail còn lại. */
async function send(label: string, to: string[], mail: MailContent, replyTo?: string) {
  if (!to.length) {
    console.warn(`[mailer] Không có người nhận cho mail ${label}, bỏ qua.`);
    return;
  }
  try {
    await transporter!.sendMail({ from, to, replyTo, ...mail });
  } catch (err) {
    console.error(`[mailer] Gửi mail ${label} thất bại:`, err);
  }
}

/** Gửi mail thông báo cho quản lý và (tuỳ chọn) mail xác nhận cho khách. Không throw. */
export async function sendLeadMails(
  lead: ContactValues,
  { confirmCustomer }: { confirmCustomer: boolean },
): Promise<void> {
  if (!transporter || !from) {
    console.warn("[mailer] Chưa cấu hình SMTP_HOST/MAIL_FROM, bỏ qua gửi mail.");
    return;
  }
  const admins = await adminRecipients();
  await Promise.all([
    send("quản lý", admins, adminLeadMail(lead), lead.email),
    confirmCustomer
      ? send("khách hàng", [lead.email], customerConfirmationMail(lead), admins[0])
      : undefined,
  ]);
}
