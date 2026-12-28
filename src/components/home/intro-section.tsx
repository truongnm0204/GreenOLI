import Image from "next/image";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";

const HIGHLIGHTS = [
  "Phân phối hóa chất & thiết bị kiểm soát côn trùng, mối, chuột",
  "Hợp tác cùng các thương hiệu quốc tế uy tín",
  "Tư vấn giải pháp an toàn, hướng tới tiêu chuẩn ESG",
  "Cam kết sản phẩm chính hãng, có tài liệu kỹ thuật / MSDS",
];

/** Khối ảnh + lời giới thiệu; dùng ở trang chủ và trang Giới thiệu. */
export function IntroSection({ showLink = false }: { showLink?: boolean }) {
  return (
    <section className="container-page grid items-center gap-7 pt-12 md:grid-cols-2 md:gap-14 md:pt-16">
      <div className="relative aspect-[1.34] overflow-hidden rounded-3xl">
        <Image
          src="/images/site/team-warehouse.webp"
          alt="Kỹ thuật viên Oli Xanh kiểm tra đơn hàng trong kho"
          fill
          sizes="(max-width: 768px) 90vw, 44vw"
          className="object-cover"
        />
      </div>
      <div>
        <h2 className="text-2xl font-bold leading-tight text-primary-dark text-balance md:text-[2.1rem]">
          Đối tác kiểm soát côn trùng đáng tin cậy khu vực phía Bắc
        </h2>
        <p className="mt-4 leading-relaxed text-text-muted">
          Oli Xanh đồng hành cùng doanh nghiệp, nhà thầu và đơn vị dịch vụ trong kiểm soát côn
          trùng, mối và chuột. Chúng tôi tin rằng hiệu quả kỹ thuật phải đi cùng an toàn cho sức
          khỏe và môi trường.
        </p>
        <ul className="mt-5 space-y-3">
          {HIGHLIGHTS.map((item) => (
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
