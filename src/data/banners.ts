import { usesGoatScene, type BannerTheme } from "@/lib/banner-options";
import { cachedQuery } from "@/lib/data-cache";
import { mediaUrl } from "@/lib/map-helpers";
import { getPayloadClient } from "@/lib/payload-client";
import type { SiteTheme } from "@/lib/site-theme-options";

export type BannerLink = { href: string; label: string };

export type BannerSlide = {
  id: number;
  eyebrow?: string;
  title: string;
  description?: string;
  cta?: BannerLink;
  secondaryCta?: BannerLink;
  /** Không có ảnh: dùng cảnh dê vàng của giao diện Tết. */
  image?: string;
  mobileImage?: string;
};

type ScheduledBanner = BannerSlide & {
  theme: BannerTheme;
  startDate?: string | null;
  endDate?: string | null;
};

/** Hiện khi admin chưa có banner nào đang chạy cho giao diện đó. */
const FALLBACK_SLIDES: Record<SiteTheme, BannerSlide> = {
  default: {
    id: 0,
    eyebrow: "Tự hào thương hiệu Việt Nam",
    title: "Oli Xanh chính thức mở rộng mạng lưới đối tác toàn Việt Nam",
    cta: { href: "/cua-hang", label: "Xem sản phẩm" },
    secondaryCta: { href: "/lien-he", label: "Nhận tư vấn" },
    image: "/images/Banner2.png",
  },
  tet: {
    id: 0,
    eyebrow: "Chúc mừng năm mới",
    title: "Đinh Mùi 2027",
    description: "Oli Xanh kính chúc Quý khách hàng và đối tác một năm an khang, thịnh vượng.",
    cta: { href: "/cua-hang", label: "Xem sản phẩm" },
    secondaryCta: { href: "/lien-he", label: "Nhận tư vấn" },
  },
};

const toLink = (label?: string | null, href?: string | null): BannerLink | undefined =>
  label && href ? { label, href } : undefined;

/** Mọi banner đang bật, theo thứ tự kéo thả. Lịch hiện lọc bên ngoài vì phụ thuộc thời điểm xem. */
const getActiveBanners = cachedQuery(
  "getActiveBanners",
  ["banners"],
  async (): Promise<ScheduledBanner[]> => {
    const payload = await getPayloadClient();
    const { docs } = await payload.find({
      collection: "banners",
      where: { isActive: { equals: true } },
      sort: "_order",
      depth: 1,
      limit: 50,
    });
    return docs.flatMap((doc) => {
      const image = usesGoatScene(doc) ? undefined : mediaUrl(doc.image);
      // Ảnh đã bị xóa khỏi kho: bỏ qua thay vì hiện khung trống.
      if (image === "") return [];
      return {
        id: doc.id,
        eyebrow: doc.eyebrow || undefined,
        title: doc.title,
        description: doc.description || undefined,
        cta: toLink(doc.buttonLabel, doc.buttonLink),
        secondaryCta: toLink(doc.secondButtonLabel, doc.secondButtonLink),
        image,
        mobileImage: (image && mediaUrl(doc.mobileImage)) || undefined,
        theme: doc.theme,
        startDate: doc.startDate,
        endDate: doc.endDate,
      };
    });
  },
);

/** Slide trang chủ của một giao diện, luôn có ít nhất một slide. */
export async function getBannerSlides(theme: SiteTheme): Promise<BannerSlide[]> {
  try {
    const now = Date.now();
    const slides = (await getActiveBanners())
      .filter(
        (banner) =>
          (banner.theme === "all" || banner.theme === theme) &&
          (!banner.startDate || Date.parse(banner.startDate) <= now) &&
          (!banner.endDate || Date.parse(banner.endDate) > now),
      )
      .map(({ theme: _theme, startDate: _start, endDate: _end, ...slide }) => slide);
    if (slides.length > 0) return slides;
  } catch (err) {
    console.error("[getBannerSlides] dùng banner có sẵn:", err);
  }
  return [FALLBACK_SLIDES[theme]];
}
