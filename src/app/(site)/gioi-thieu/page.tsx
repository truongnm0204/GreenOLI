import type { Metadata } from "next";
import Image from "next/image";
import Script from "next/script";
import { PageHeader } from "@/components/layout/page-header";
import { IntroSection } from "@/components/home/intro-section";
import { VisionMissionSection } from "@/components/home/vision-mission";
import { ContactCta } from "@/components/home/contact-cta";
import { MotionWrapper } from "@/components/ui/motion-wrapper";
import { buildMetadata } from "@/lib/seo";
import { breadcrumbSchema } from "@/lib/json-ld";

export const metadata: Metadata = buildMetadata({
  title: "Về Oli Xanh – Giải pháp kiểm soát côn trùng & Đội ngũ",
  description:
    "Oli Xanh phân phối hóa chất và thiết bị kiểm soát côn trùng, mối, chuột khu vực phía Bắc. Tìm hiểu sứ mệnh, giá trị cốt lõi và đội ngũ kỹ sư.",
  path: "/gioi-thieu",
});

export const revalidate = 300;

const STATS = [
  { value: "15", label: "Tỉnh thành phân phối" },
  { value: "500+", label: "Khách hàng doanh nghiệp" },
  { value: "50+", label: "Chuyên gia y tế & cố vấn" },
  { value: "10+", label: "Năm kinh nghiệm" },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        tone="panel"
        title="Về Oli Xanh"
        description="Đối tác phân phối giải pháp kiểm soát côn trùng cho doanh nghiệp Việt Nam."
        breadcrumb={[{ label: "Về Oli Xanh" }]}
      />
      <IntroSection />

      <section className="container-page grid items-center gap-7 py-12 md:grid-cols-2 md:gap-14 md:py-16">
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl md:order-last">
          <Image
            src="/images/about/team.png"
            alt="Văn phòng Oli Xanh và đội ngũ làm việc"
            fill
            sizes="(max-width: 768px) 90vw, 44vw"
            className="object-cover"
          />
        </div>
        <MotionWrapper>
          <h2 className="text-2xl font-bold leading-tight text-primary-dark text-balance md:text-[2.1rem]">
            Từ một cửa hàng nhỏ đến mạng lưới phân phối toàn quốc
          </h2>
          <div className="mt-4 space-y-4 leading-relaxed text-text-muted">
            <p>
              Công ty TNHH Hóa Chất và Thiết Bị Oli Xanh tự hào là nhà phân phối độc quyền khu vực phía Bắc các sản phẩm kiểm soát côn trùng, mối, chuột từ các tập đoàn đa quốc gia hàng đầu như Bayer, Syngenta, Ensystex, Sumitomo, BASF (Mythic, Seclira).
            </p>
            <p>
              Chúng tôi chuyên cung cấp tất cả các giải pháp mang tính an toàn tuyệt đối đối với con người, vật nuôi và môi trường. Mục tiêu hướng đến của Oli Xanh luôn là tiêu chuẩn ESG – cam kết phát triển bền vững, mang lại giá trị dài lâu cho khách hàng và cộng đồng.
            </p>
          </div>
          <dl className="mt-6 grid grid-cols-2 gap-5 border-t border-border-soft pt-6">
            {STATS.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse">
                <dt className="text-sm text-text-muted">{stat.label}</dt>
                <dd className="text-3xl font-bold text-primary-dark md:text-4xl">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </MotionWrapper>
      </section>

      <VisionMissionSection />

      <ContactCta />

      <Script
        id="ld-about-breadcrumb"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbSchema([
              { name: "Trang chủ", href: "/" },
              { name: "Về Oli Xanh", href: "/gioi-thieu" },
            ]),
          ),
        }}
      />
    </>
  );
}
