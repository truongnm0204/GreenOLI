import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { Product } from "@/types/product";

type Props = {
  product: Product;
  /** Nhãn danh mục. Truyền từ nơi gọi đã có category để tránh query lồng. */
  categoryLabel?: string;
};

export function ProductCard({ product, categoryLabel }: Props) {
  return (
    <Card
      padding="none"
      className="group h-full p-1.5 transition-all duration-300 hover:-translate-y-1.5"
    >
      <Link
        href={`/san-pham/${product.slug}`}
        className="flex h-full flex-col rounded-[1.25rem] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <div className="relative aspect-square overflow-hidden rounded-[1.25rem] bg-[radial-gradient(ellipse_at_50%_45%,#fff_28%,var(--color-surface-container))] sm:aspect-[6/5]">
          <Image
            src={product.heroImage}
            alt={product.name}
            fill
            sizes="(max-width: 1024px) 50vw, 25vw"
            className="object-contain p-4 mix-blend-multiply transition-transform duration-700 group-hover:scale-105"
          />
        </div>
        <div className="flex flex-1 flex-col p-3 pt-4 sm:p-4">
          {categoryLabel ? <p className="mb-1.5 text-xs text-text-muted">{categoryLabel}</p> : null}
          <h3 className="line-clamp-2 min-h-[2.75em] font-bold leading-snug text-primary-dark sm:text-lg sm:leading-snug">
            {product.name}
          </h3>
          <p className="mt-2 hidden flex-1 text-sm leading-relaxed text-text-muted sm:line-clamp-3">
            {product.shortDescription}
          </p>
          <span className="mt-4 flex items-center justify-between border-t border-border-soft pt-3 text-sm font-semibold text-primary-dark">
            Xem chi tiết
            <span className="grid size-9 place-items-center rounded-full bg-primary/10 transition-colors group-hover:bg-primary group-hover:text-on-primary">
              <ArrowRight className="size-4" aria-hidden />
            </span>
          </span>
        </div>
      </Link>
    </Card>
  );
}
