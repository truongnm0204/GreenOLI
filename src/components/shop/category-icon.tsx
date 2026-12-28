import {
  Beaker,
  Bug,
  Droplets,
  FlaskConical,
  Leaf,
  Microscope,
  Mouse,
  Package,
  Rat,
  ShieldAlert,
  ShieldCheck,
  Snail,
  Sparkles,
  SprayCan,
  Worm,
  Wrench,
  type LucideIcon,
  type LucideProps,
} from "lucide-react";

/** Import từng icon thay vì cả bộ lucide; cần icon mới cho danh mục thì thêm vào đây. */
const ICONS: Record<string, LucideIcon> = {
  beaker: Beaker,
  bug: Bug,
  droplets: Droplets,
  flaskconical: FlaskConical,
  leaf: Leaf,
  microscope: Microscope,
  mouse: Mouse,
  package: Package,
  rat: Rat,
  shieldalert: ShieldAlert,
  shieldcheck: ShieldCheck,
  snail: Snail,
  sparkles: Sparkles,
  spraycan: SprayCan,
  worm: Worm,
  wrench: Wrench,
};

/** Icon theo `iconKey` nhập trong CMS (không phân biệt hoa thường); không có → hình lá. */
export function CategoryIcon({ iconKey, ...props }: { iconKey: string } & LucideProps) {
  const Icon = ICONS[iconKey.trim().toLowerCase()] ?? Leaf;
  return <Icon aria-hidden {...props} />;
}
