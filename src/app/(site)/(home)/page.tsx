import Script from "next/script";
import type { Metadata } from "next";
import { BenefitsStrip } from "@/components/home/benefits-strip";
import { CategoryShowcase } from "@/components/home/category-showcase";
import { ContactCta } from "@/components/home/contact-cta";
import { FaqSection } from "@/components/home/faq-section";
import { FeaturedProductsSection } from "@/components/home/featured-products-section";
import { HomeBanner } from "@/components/home/home-banner";
import { IntroSection } from "@/components/home/intro-section";
import { SupplierLogos } from "@/components/home/supplier-logos";
import { TetHero } from "@/components/tet/tet-hero";
import { getBannerSlides } from "@/data/banners";
import { getSiteAppearance } from "@/lib/site-theme";
import { buildMetadata } from "@/lib/seo";
import { breadcrumbSchema } from "@/lib/json-ld";

export const metadata: Metadata = buildMetadata({
  title: "Oli Xanh – Giải pháp kiểm soát côn trùng, mối & chuột",
  description:
    "Công ty TNHH Hóa Chất và Thiết Bị Oli Xanh phân phối độc quyền khu vực phía Bắc sản phẩm kiểm soát côn trùng, mối, chuột từ các tập đoàn đa quốc gia. An toàn – ESG – tư vấn chuyên sâu.",
  path: "/",
});

// ISR thay SSG: build không cần DB, nội dung mới hiện sau tối đa 5 phút.
// (Trang chủ gọi nhiều section async query Payload — nếu để SSG, Vercel build
//  sẽ treo khi DB chưa reachable trong lúc "Generating static pages".)
export const revalidate = 300;

export default async function HomePage() {
  const { theme, fireworks } = await getSiteAppearance();
  const slides = await getBannerSlides(theme);

  return (
    <>
      {theme === "tet" ? (
        <TetHero slides={slides} fireworks={fireworks} />
      ) : (
        <HomeBanner slides={slides} />
      )}
      <BenefitsStrip />
      <CategoryShowcase />
      <FeaturedProductsSection />
      <SupplierLogos />
      <IntroSection showLink />
      <FaqSection />
      <ContactCta />
      <Script
        id="ld-home-breadcrumb"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbSchema([{ name: "Trang chủ", href: "/" }]),
          ),
        }}
      />
    </>
  );
}
