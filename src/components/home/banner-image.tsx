import Image, { getImageProps } from "next/image";
import type { BannerSlide } from "@/data/banners";

type BannerImageProps = {
  slide: BannerSlide;
  sizes: string;
  className: string;
  /** Slide đầu tiên: tải ngay để không chậm LCP. */
  priority: boolean;
};

/** Ảnh nền của một slide; có ảnh điện thoại riêng thì trình duyệt chỉ tải đúng một trong hai. */
export function BannerImage({ slide, sizes, className, priority }: BannerImageProps) {
  if (!slide.image) return null;
  const common = { alt: "", fill: true, sizes, className, priority };
  if (!slide.mobileImage) return <Image {...common} alt="" src={slide.image} />;

  const { props: desktop } = getImageProps({ ...common, src: slide.image });
  const { props: mobile } = getImageProps({ ...common, src: slide.mobileImage, sizes: "95vw" });
  return (
    <picture>
      <source media="(max-width: 767px)" srcSet={mobile.srcSet ?? mobile.src} sizes={mobile.sizes} />
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- props từ getImageProps, đã tối ưu */}
      <img {...desktop} />
    </picture>
  );
}
