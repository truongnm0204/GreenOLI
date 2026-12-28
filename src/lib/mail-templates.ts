import type { ContactValues } from "@/lib/contact-schema";
import { SITE_CONFIG } from "@/data/site-config";

/** Template mail tiếng Việt cho form tư vấn. Hàm thuần: nhận lead, trả subject/html/text. */

export type MailContent = { subject: string; html: string; text: string };

const escapeHtml = (s: string): string =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const oneLine = (s: string): string => s.replace(/\s+/g, " ").trim();

/** Khung chung: bảng + style inline để hiển thị đúng trên Gmail/Outlook. */
const layout = (heading: string, body: string): string => `<!doctype html>
<html lang="vi">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;padding:24px 12px;background:#f3f6ee;font-family:Arial,Helvetica,sans-serif;color:#26331f">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:12px;overflow:hidden">
<tr><td style="background:#4f7a00;padding:20px 28px;color:#ffffff;font-size:20px;font-weight:bold">${escapeHtml(SITE_CONFIG.name)}</td></tr>
<tr><td style="padding:28px;font-size:15px;line-height:1.6">
<h1 style="margin:0 0 16px;font-size:20px;line-height:1.35">${heading}</h1>
${body}
</td></tr>
<tr><td style="padding:18px 28px;background:#f8faf4;border-top:1px solid #e3ead6;font-size:12px;line-height:1.6;color:#5c6b52">
${escapeHtml(SITE_CONFIG.tagline)}<br>${escapeHtml(SITE_CONFIG.address)}<br>Hotline: ${escapeHtml(SITE_CONFIG.hotline)}
</td></tr>
</table>
</td></tr></table>
</body>
</html>`;

/** Mail cho quản lý: đủ thông tin form. */
export function adminLeadMail(lead: ContactValues, sentAt = new Date()): MailContent {
  const rows: Array<[string, string]> = [
    ["Họ tên", lead.fullName],
    ["Điện thoại", lead.phone],
    ["Email", lead.email],
    ["Chủ đề", lead.subject],
    ["Nội dung", lead.message],
    ["Thời gian gửi", sentAt.toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })],
  ];
  const cell = "padding:10px 12px;border:1px solid #e3ead6;vertical-align:top";
  const table = rows
    .map(
      ([label, value]) =>
        `<tr><td style="${cell};width:120px;background:#f8faf4;font-weight:bold">${label}</td>` +
        `<td style="${cell};word-break:break-word">${escapeHtml(value).replace(/\r?\n/g, "<br>")}</td></tr>`,
    )
    .join("");

  return {
    subject: oneLine(`[Tư vấn] ${lead.subject} - ${lead.fullName}`),
    html: layout(
      "Có khách hàng mới cần tư vấn",
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:14px">${table}</table>
<p style="margin:20px 0 0">Bấm <b>Trả lời</b> để gửi mail thẳng cho khách, hoặc <a href="${escapeHtml(SITE_CONFIG.url)}/admin/collections/leads" style="color:#4f7a00">mở danh sách liên hệ</a>.</p>`,
    ),
    text: rows.map(([label, value]) => `${label}: ${value}`).join("\n"),
  };
}

/**
 * Mail xác nhận cho khách. Cố ý KHÔNG chép lại chủ đề/nội dung: ai cũng điền được
 * email của người khác, chép lại sẽ biến form thành công cụ gửi spam hộ.
 * Tên cũng chỉ dùng khi trông giống tên người (chữ cái, không số/link).
 */
export function customerConfirmationMail(lead: ContactValues): MailContent {
  const name = oneLine(lead.fullName);
  const greeting = /^[\p{L}\p{M}\s'-]{2,50}$/u.test(name) ? name : "Quý khách";
  const hours = SITE_CONFIG.workingHours;

  return {
    subject: `${SITE_CONFIG.name} đã nhận yêu cầu tư vấn của bạn`,
    html: layout(
      `Cảm ơn ${escapeHtml(greeting)} đã liên hệ!`,
      `<p style="margin:0 0 14px">${escapeHtml(SITE_CONFIG.name)} đã nhận được yêu cầu tư vấn của bạn. Đội ngũ kỹ sư sẽ phản hồi trong vòng <b>24 giờ</b>.</p>
<p style="margin:0 0 20px">Cần hỗ trợ gấp, vui lòng gọi hotline (${escapeHtml(hours)}):</p>
<p style="margin:0 0 20px">${SITE_CONFIG.hotlines
        .map(
          (h) =>
            `<a href="tel:${h.tel}" style="display:inline-block;margin:0 8px 8px 0;padding:10px 18px;border-radius:999px;background:#4f7a00;color:#ffffff;text-decoration:none;font-weight:bold">${h.label}</a>`,
        )
        .join("")}</p>
<p style="margin:0;font-size:13px;color:#5c6b52">Nếu bạn không gửi yêu cầu này, vui lòng bỏ qua email.</p>`,
    ),
    text: [
      `Cảm ơn ${greeting} đã liên hệ!`,
      `${SITE_CONFIG.name} đã nhận được yêu cầu tư vấn của bạn và sẽ phản hồi trong vòng 24 giờ.`,
      `Hotline: ${SITE_CONFIG.hotline} (${hours})`,
      "Nếu bạn không gửi yêu cầu này, vui lòng bỏ qua email.",
    ].join("\n\n"),
  };
}
