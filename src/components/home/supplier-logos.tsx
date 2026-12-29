import Image from "next/image";

/**
 * Logo gốc của các hãng cung cấp. Các file có viền trống khác nhau nên `height` (px hiển thị)
 * được chỉnh riêng để phần chữ nhìn cân nhau; `shiftY` bù cho file có chữ không nằm giữa.
 */
const LOGOS = [
  { src: "/logoSyngenta.png", alt: "Syngenta", ratio: 494 / 505, height: 118 },
  { src: "/logoBASF.png", alt: "BASF", ratio: 632 / 316, height: 74 },
  { src: "/Logo_Envu_R_Gradient_RGB-with space.png", alt: "Envu", ratio: 1269 / 777, height: 107 },
  { src: "/logoEnsystex.png", alt: "Ensystex", ratio: 1530 / 280, height: 27, shiftY: 6 },
  { src: "/logoSumimoto.png", alt: "Sumitomo Chemical", ratio: 840 / 145, height: 36 },
];

/** Năm logo trong các ô bằng nhau: một hàng trên desktop, 3 + 2 canh giữa trên mobile. */
export function SupplierLogos() {
  return (
    <section
      aria-labelledby="supplier-logos-title"
      className="container-page mt-10 border-y border-border-soft py-6 md:mt-14 md:py-8"
    >
      <h2
        id="supplier-logos-title"
        className="text-center text-base font-bold text-primary-dark md:text-lg"
      >
        Thương hiệu phân phối
      </h2>
      <ul className="mt-4 flex flex-wrap justify-center gap-y-3 md:mt-5">
        {LOGOS.map(({ src, alt, ratio, height, shiftY = 0 }) => (
          <li
            key={src}
            className="flex h-14 w-1/3 items-center justify-center overflow-hidden md:w-1/5"
          >
            <Image
              src={src}
              alt={alt}
              width={Math.round(height * ratio)}
              height={height}
              className="max-w-none shrink-0 scale-[0.72] mix-blend-multiply md:scale-100"
              style={{ translate: `0 ${shiftY}px` }}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
