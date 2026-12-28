import { after, NextRequest, NextResponse } from "next/server";
import { getPayloadClient } from "@/lib/payload-client";
import { ContactSchema } from "@/lib/contact-schema";
import { sendLeadMails } from "@/lib/mailer";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";

/**
 * POST /api/contact — nhận contact form:
 * 1. rate-limit theo IP  2. honeypot chống bot  3. validate zod
 * 4. lưu lead vào DB      5. trả kết quả, rồi mới gửi mail (SMTP lỗi/chậm không ảnh hưởng khách)
 */

const MINUTE = 60_000;

export async function POST(req: NextRequest) {
  if (!checkRateLimit(`ip:${clientIp(req.headers)}`, 5, MINUTE)) {
    return NextResponse.json(
      { ok: false, error: "Bạn gửi quá nhiều lần. Vui lòng thử lại sau ít phút." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }

  // Honeypot: field ẩn "company" — bot thường điền, người thật để trống.
  // Trả ok giả để bot không biết bị chặn, nhưng không tạo lead.
  const honeypot = (body as Record<string, unknown>)?.company;
  if (typeof honeypot === "string" && honeypot.trim() !== "") {
    return NextResponse.json({ ok: true });
  }

  const parsed = ContactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Vui lòng kiểm tra lại thông tin.", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const data = parsed.data;

  try {
    const payload = await getPayloadClient();
    await payload.create({
      collection: "leads",
      data: { ...data, status: "new" },
    });
  } catch (err) {
    console.error("[contact] Lưu lead thất bại:", err);
    return NextResponse.json(
      { ok: false, error: "Có lỗi xảy ra. Vui lòng thử lại sau." },
      { status: 500 },
    );
  }

  // Mỗi địa chỉ chỉ nhận tối đa 3 mail xác nhận/giờ, tránh bị lợi dụng để dội mail người khác.
  // Vượt hạn mức vẫn lưu lead và báo quản lý.
  const confirmCustomer = checkRateLimit(`mail:${data.email.toLowerCase()}`, 3, 60 * MINUTE);
  after(() => sendLeadMails(data, { confirmCustomer }));

  return NextResponse.json({ ok: true });
}
