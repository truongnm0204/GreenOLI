import { FaqSection } from "@/components/home/faq-section";
import { TetHero } from "./tet-hero";
import {
  TetBenefits,
  TetCategories,
  TetFeaturedProducts,
  TetSectors,
} from "./tet-home-sections";
import { TetContactCta, TetIntro } from "./tet-panels";
import { TetSupplierLogos } from "./tet-supplier-logos";

/** Trang chủ của giao diện Tết; dữ liệu sản phẩm, danh mục lấy từ CMS. */
export function TetHome() {
  return (
    <>
      <TetHero />
      <TetBenefits />
      <TetCategories />
      <TetFeaturedProducts />
      <TetSectors />
      <TetSupplierLogos />
      <TetIntro showLink />
      <FaqSection />
      <TetContactCta />
    </>
  );
}
