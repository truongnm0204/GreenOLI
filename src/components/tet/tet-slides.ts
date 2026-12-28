/** Nội dung slider trang chủ của giao diện Tết. */
export type TetSlide = {
  lead: string;
  title: string;
  description: string;
  cta: { href: string; label: string };
  secondaryCta?: { href: string; label: string };
  /** Slide đầu không có ảnh: dùng cảnh dê vàng. */
  image?: string;
};

export const TET_SLIDES: TetSlide[] = [
  {
    lead: "Chúc mừng năm mới",
    title: "Đinh Mùi 2027",
    description:
      "Oli Xanh kính chúc Quý khách hàng và đối tác một năm an khang, thịnh vượng.",
    cta: { href: "/cua-hang", label: "Xem sản phẩm" },
    secondaryCta: { href: "/lien-he", label: "Nhận tư vấn" },
  },
  {
    lead: "Kiểm soát côn trùng",
    title: "Cho nhà xưởng",
    description:
      "Khám phá các chế phẩm kiểm soát côn trùng cho nhà máy và kho hàng.",
    cta: { href: "/cua-hang", label: "Xem danh mục" },
    image: "/theme/tet/factory-control.webp",
  },
  {
    lead: "Đồng hành cùng",
    title: "Doanh nghiệp Việt",
    description:
      "Đội ngũ Oli Xanh hỗ trợ lựa chọn sản phẩm, cung cấp hồ sơ và giao hàng trên toàn quốc.",
    cta: { href: "/gioi-thieu", label: "Về Oli Xanh" },
    image: "/theme/tet/team-warehouse.webp",
  },
  {
    lead: "Tư vấn kỹ thuật",
    title: "Cùng Oli Xanh",
    description:
      "Trao đổi với kỹ sư về nhu cầu của công trình và nhận báo giá phù hợp.",
    cta: { href: "/lien-he", label: "Liên hệ ngay" },
    image: "/theme/tet/technical-advice.webp",
  },
];
