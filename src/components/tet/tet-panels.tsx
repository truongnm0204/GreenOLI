import Image from "next/image";
import { Check, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SITE_CONFIG, primaryTelHref } from "@/data/site-config";
import Link from "next/link";

const PROMISES = [
  "Sản phẩm chính hãng, đầy đủ MSDS và COA",
  "Tư vấn quy cách và báo giá theo công trình",
  "Hỗ trợ kỹ thuật và giao hàng toàn quốc",
];

/** Khối ảnh + lời giới thiệu; dùng ở trang chủ và trang Giới thiệu. */
export function TetIntro({ showLink = false }: { showLink?: boolean }) {
  return (
    <section className="container-page grid items-center gap-7 pt-12 md:grid-cols-2 md:gap-14 md:pt-16">
      <div className="relative aspect-[1.34] overflow-hidden rounded-3xl">
        <Image
          src="/theme/tet/team-warehouse.webp"
          alt="Kỹ thuật viên Oli Xanh kiểm tra đơn hàng trong kho"
          fill
          sizes="(max-width: 768px) 90vw, 44vw"
          className="object-cover"
        />
      </div>
      <div>
        <h2 className="text-2xl font-bold leading-tight text-primary-dark text-balance md:text-[2.1rem]">
          Giải pháp kiểm soát côn trùng cho doanh nghiệp
        </h2>
        <p className="mt-4 leading-relaxed text-text-muted">
          Oli Xanh đồng hành cùng các đơn vị dịch vụ kiểm soát dịch hại, nhà máy và chuỗi cung ứng
          trên toàn quốc.
        </p>
        <ul className="mt-5 space-y-3">
          {PROMISES.map((item) => (
            <li key={item} className="flex items-start gap-3">
              <Check className="mt-1 size-4 shrink-0 text-primary" aria-hidden />
              {item}
            </li>
          ))}
        </ul>
        {showLink ? (
          <Button href="/gioi-thieu" className="mt-7">
            Về Oli Xanh
          </Button>
        ) : null}
      </div>
    </section>
  );
}

/** Lời kêu gọi liên hệ trên nền emerald. */
export function TetContactCta() {
  return (
    <section className="container-page py-12 md:py-16">
      <div className="tet-emerald-panel flex flex-col gap-6 rounded-3xl px-6 py-8 md:flex-row md:items-center md:justify-between md:px-14 md:py-12">
        <SpringBackdrop />
        <div>
          <h2 className="text-2xl font-bold text-[#f3d194] md:text-[1.75rem]">
            Cần tư vấn cho công trình?
          </h2>
          <p className="mt-2">Liên hệ đội ngũ kỹ thuật của Oli Xanh.</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <a href={primaryTelHref()} className="tet-gold-button">
            <Phone className="size-4" aria-hidden />
            {SITE_CONFIG.hotlines[0].label}
          </a>
          <Link href="/lien-he" className="tet-ghost-button">
            Để lại thông tin
          </Link>
        </div>
      </div>
    </section>
  );
}

/** Ảnh dê vàng chìm phía sau khối emerald. */
export function SpringBackdrop() {
  return (
    <Image
      src="/theme/tet/spring-goat.webp"
      alt=""
      fill
      sizes="(max-width: 768px) 90vw, 60vw"
      quality={60}
      className="-z-10 object-cover object-right opacity-[0.17] mix-blend-luminosity"
    />
  );
}
