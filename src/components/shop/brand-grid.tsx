import Image from "next/image";
import Link from "next/link";
import type { Brand } from "@/types/brand";

/** Logo gốc của các hãng quen thuộc; hãng khác dùng logo tải lên trong CMS. */
const LOCAL_LOGOS: Array<[keyword: string, src: string]> = [
  ["envu", "/Logo_Envu_R_Gradient_RGB-with space.png"],
  ["basf", "/logoBASF.png"],
  ["sumitomo", "/logoSumimoto.png"],
  ["syngenta", "/logoSyngenta.png"],
  ["ensystex", "/logoEnsystex.png"],
];

export function BrandGrid({ brands }: { brands: Brand[] }) {
  if (brands.length === 0) {
    return <p className="py-12 text-center text-text-muted">Đang cập nhật danh sách hãng.</p>;
  }
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
      {brands.map((brand) => {
        const name = brand.name.toLowerCase();
        const logo = LOCAL_LOGOS.find(([key]) => name.includes(key))?.[1] ?? brand.logo;
        return (
          <li key={brand.slug}>
            <Link
              href={`/cua-hang/hang/${brand.slug}`}
              className="group flex h-full flex-col items-center gap-3 rounded-[20px] border border-border-soft bg-white px-4 pb-4 pt-5 text-center text-sm font-semibold text-primary-dark transition-transform duration-300 hover:-translate-y-1 md:pb-5 md:text-base"
            >
              <span className="relative grid h-20 w-full place-items-center md:h-24">
                {logo ? (
                  <Image
                    src={logo}
                    alt=""
                    fill
                    sizes="(max-width: 768px) 45vw, 20vw"
                    className="object-contain transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <span className="text-3xl font-bold text-text-muted">{brand.name[0]}</span>
                )}
              </span>
              {brand.name}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
