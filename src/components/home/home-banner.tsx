import Image from "next/image";
import { Button } from "@/components/ui/button";

/** Banner trang chủ của theme Mặc định; theme Tết thay bằng slider chúc Tết. */
export function HomeBanner() {
  return (
    <section className="relative isolate mx-auto flex min-h-[480px] w-[95%] max-w-[1620px] items-center justify-center overflow-hidden rounded-[26px] px-5 py-12 text-center md:h-[clamp(456px,36.7vw,623px)] md:w-[96%] md:rounded-[32px]">
      <Image
        src="/images/Banner2.png"
        alt=""
        fill
        priority
        sizes="96vw"
        className="-z-10 object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_45%,#ffffffd9_20%,#ffffff40_70%)]" />
      <div className="max-w-3xl">
        <p className="font-semibold text-primary-dark">Tự hào thương hiệu Việt Nam</p>
        <h1 className="mt-3 text-[1.9rem] font-bold leading-tight text-primary-dark text-balance md:text-5xl md:leading-[1.15]">
          Oli Xanh chính thức mở rộng mạng lưới đối tác toàn Việt Nam
        </h1>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button href="/cua-hang" className="h-12">
            Xem sản phẩm
          </Button>
          <Button href="/lien-he" variant="outline" className="h-12 bg-white/80">
            Nhận tư vấn
          </Button>
        </div>
      </div>
    </section>
  );
}
