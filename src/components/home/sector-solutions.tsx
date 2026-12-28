import Image from "next/image";
import { SectionHeader } from "@/components/ui/section-header";

const SECTORS = [
  { label: "Nhà máy", image: "sector-factory" },
  { label: "Khách sạn", image: "sector-hotel" },
  { label: "Nhà hàng", image: "sector-restaurant" },
  { label: "Kho xưởng", image: "sector-warehouse" },
];

export function SectorSolutions() {
  return (
    <section className="container-page pt-12 md:pt-16">
      <SectionHeader title="Giải pháp theo ngành" link={{ href: "/lien-he", label: "Nhận tư vấn" }} />
      <ul className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
        {SECTORS.map(({ label, image }) => (
          <li key={image} className="group relative aspect-[1.08] overflow-hidden rounded-3xl">
            <Image
              src={`/images/site/${image}.webp`}
              alt=""
              fill
              sizes="(max-width: 1024px) 46vw, 22vw"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
            <span className="absolute inset-x-4 bottom-4 text-base font-bold text-white md:inset-x-6 md:bottom-6 md:text-xl">
              {label}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
