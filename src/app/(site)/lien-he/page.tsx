import type { Metadata } from "next";
import Script from "next/script";
import { Suspense } from "react";
import {
  Mail,
  MapPin,
  Phone,
  Clock,
  Facebook,
  Youtube,
  MessageCircle,
  Send,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { ContactForm } from "@/components/contact/contact-form";
import {
  SITE_CONFIG,
  activeSocialLinks,
} from "@/data/site-config";
import { buildMetadata } from "@/lib/seo";
import { breadcrumbSchema, localBusinessSchema } from "@/lib/json-ld";

export const metadata: Metadata = buildMetadata({
  title: "Liên Hệ – Tư vấn giải pháp kiểm soát côn trùng",
  description:
    "Liên hệ Oli Xanh để nhận tư vấn sản phẩm và giải pháp kiểm soát côn trùng, mối, chuột. Hotline hỗ trợ trong giờ làm việc.",
  path: "/lien-he",
});

const SOCIAL_ICON = {
  facebook: Facebook,
  youtube: Youtube,
  zalo: MessageCircle,
  tiktok: Send,
} as const;

const SOCIAL_LABEL: Record<keyof typeof SITE_CONFIG.social, string> = {
  facebook: "Facebook",
  youtube: "YouTube",
  zalo: "Zalo",
  tiktok: "TikTok",
};

const CONTACT_ITEMS = [
  { icon: MapPin, label: "Địa chỉ", value: SITE_CONFIG.address },
  ...SITE_CONFIG.hotlines.map((h) => ({
    icon: Phone,
    label: "Hotline",
    value: h.label,
    href: `tel:${h.tel}`,
  })),
  { icon: Mail, label: "Email", value: SITE_CONFIG.email, href: `mailto:${SITE_CONFIG.email}` },
  { icon: Clock, label: "Giờ làm việc", value: SITE_CONFIG.workingHours },
].filter((item) => item.value);

export default function ContactPage() {
  const socials = activeSocialLinks();

  return (
    <>
      <PageHeader
        title="Liên hệ với Oli Xanh"
        description="Để lại thông tin – đội ngũ kỹ sư của chúng tôi sẽ phản hồi trong vòng 24 giờ."
        breadcrumb={[{ label: "Liên hệ" }]}
      />

      <section className="container-page grid gap-6 py-8 md:py-12 lg:grid-cols-5 lg:gap-8">
        <Card className="rounded-3xl md:p-10 lg:col-span-3">
          <h2 className="text-xl font-bold text-primary-dark md:text-3xl">Gửi yêu cầu tư vấn</h2>
          <p className="mb-6 mt-2 text-text-muted">
            Mọi thông tin của bạn được bảo mật theo chính sách của Oli Xanh.
          </p>
          <Suspense fallback={<p className="text-sm text-text-muted">Đang tải form…</p>}>
            <ContactForm />
          </Suspense>
        </Card>

        <div className="space-y-6 lg:col-span-2">
          <div className="brand-panel rounded-3xl p-6 md:p-8">
            <h3 className="text-xl font-bold text-primary-light">Thông tin liên hệ</h3>
            <ul className="mt-6 space-y-5">
              {CONTACT_ITEMS.map(({ icon: Icon, label, value, ...item }) => (
                <li key={value} className="flex items-start gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white/10 text-primary-light">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <div>
                    <p className="text-sm text-white/75">{label}</p>
                    {"href" in item ? (
                      <a href={item.href} className="font-medium hover:underline">
                        {value}
                      </a>
                    ) : (
                      <p className="font-medium">{value}</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {socials.length > 0 ? (
            <Card className="rounded-3xl md:p-8">
              <h3 className="text-xl font-bold text-primary-dark">Kết nối mạng xã hội</h3>
              <div className="mt-4 flex flex-wrap gap-3">
                {socials.map(({ key, href }) => {
                  const Icon = SOCIAL_ICON[key] ?? Send;
                  return (
                    <a
                      key={key}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={SOCIAL_LABEL[key]}
                      className="grid size-12 place-items-center rounded-xl bg-surface-container text-primary-dark transition-colors hover:bg-primary-light"
                    >
                      <Icon className="size-5" />
                    </a>
                  );
                })}
              </div>
            </Card>
          ) : null}
        </div>
      </section>

      <section className="container-page pb-12 md:pb-16" aria-label="Bản đồ Google Maps">
        <iframe
          title="Vị trí Oli Xanh trên Google Maps"
          src={SITE_CONFIG.mapEmbedUrl}
          width="100%"
          height="450"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="block w-full rounded-3xl"
        />
      </section>

      <Script
        id="ld-contact-business"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(localBusinessSchema()),
        }}
      />
      <Script
        id="ld-contact-breadcrumb"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbSchema([
              { name: "Trang chủ", href: "/" },
              { name: "Liên hệ", href: "/lien-he" },
            ]),
          ),
        }}
      />
    </>
  );
}
