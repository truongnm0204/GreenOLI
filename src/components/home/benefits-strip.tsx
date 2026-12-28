import { FileCheck2, Headset, ShieldCheck, Truck } from "lucide-react";

const BENEFITS = [
  { icon: ShieldCheck, label: "Sản phẩm chính hãng" },
  { icon: FileCheck2, label: "Đầy đủ chứng từ" },
  { icon: Truck, label: "Giao hàng toàn quốc" },
  { icon: Headset, label: "Hỗ trợ kỹ thuật" },
];

export function BenefitsStrip() {
  return (
    <ul className="container-page grid grid-cols-2 gap-x-3 gap-y-3 border-b border-border-soft py-5 md:grid-cols-4 md:gap-0 md:divide-x md:divide-border-soft md:py-6">
      {BENEFITS.map(({ icon: Icon, label }) => (
        <li
          key={label}
          className="flex items-center gap-2 text-[13px] font-semibold text-primary-dark md:justify-center md:gap-3 md:text-base"
        >
          <Icon className="size-5 shrink-0 text-tertiary md:size-6" strokeWidth={1.6} aria-hidden />
          {label}
        </li>
      ))}
    </ul>
  );
}
