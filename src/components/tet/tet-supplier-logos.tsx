import Image from "next/image";

/**
 * Logo gốc của các hãng cung cấp và logo GreenOLI. Các file có viền trắng khác nhau
 * nên `height` (px hiển thị) được chỉnh riêng để phần chữ nhìn cân nhau.
 */
const LOGOS = [
  { src: "/logo.svg", alt: "GreenOLI", ratio: 240 / 84, height: 52 },
  { src: "/logoSyngenta.png", alt: "Syngenta", ratio: 494 / 505, height: 118 },
  { src: "/logoBASF.png", alt: "BASF", ratio: 632 / 316, height: 74 },
  { src: "/Logo_Envu_R_Gradient_RGB-with space.png", alt: "Envu", ratio: 1269 / 777, height: 107 },
  { src: "/logoEnsystex.png", alt: "Ensystex", ratio: 1530 / 280, height: 31 },
  { src: "/logoSumimoto.png", alt: "Sumitomo Chemical", ratio: 840 / 145, height: 38 },
];

function LogoSet({ duplicate = false }: { duplicate?: boolean }) {
  return (
    <ul className="tet-logos-set" aria-hidden={duplicate} data-duplicate={duplicate}>
      {LOGOS.map(({ src, alt, ratio, height }) => (
        <li key={src}>
          <Image
            src={src}
            alt={duplicate ? "" : alt}
            width={Math.round(height * ratio)}
            height={height}
          />
        </li>
      ))}
    </ul>
  );
}

/** Dải logo chạy ngang; dừng khi rê chuột, đứng yên khi người dùng tắt chuyển động. */
export function TetSupplierLogos() {
  return (
    <section
      aria-label="Thương hiệu phân phối"
      className="container-page mt-10 flex flex-col gap-4 border-y border-border-soft py-6 md:mt-14 md:flex-row md:items-center md:gap-8"
    >
      <h2 className="shrink-0 text-base font-bold text-primary-dark md:text-lg">
        Thương hiệu phân phối
      </h2>
      <div className="tet-logos-window">
        <div className="tet-logos-belt">
          <LogoSet />
          <LogoSet duplicate />
        </div>
      </div>
    </section>
  );
}
