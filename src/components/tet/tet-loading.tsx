import Image from "next/image";
import { cn } from "@/lib/cn";

export type LoadingVariant = "page" | "catalog" | "product";

const Block = ({ className }: { className: string }) => (
  <div className={cn("tet-loading-block", className)} />
);

function ProductTiles() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
      {Array.from({ length: 4 }, (_, i) => (
        <Block key={i} className="aspect-[0.68] rounded-3xl" />
      ))}
    </div>
  );
}

/** Màn chờ của giao diện Tết: khung xương cho cửa hàng/sản phẩm, huy hiệu dê vàng cho trang khác. */
export function TetLoading({ variant }: { variant: LoadingVariant }) {
  if (variant === "page") {
    return (
      <div className="tet-loading-emblem-screen" role="status">
        <div className="tet-loading-emblem">
          <span className="tet-loading-ring" />
          <Image src="/theme/tet/golden-goat.webp" alt="" width={190} height={127} sizes="190px" />
        </div>
        <p>Đang chuẩn bị giải pháp xanh…</p>
      </div>
    );
  }
  return (
    <div className="container-page space-y-6 py-8" role="status">
      <span className="sr-only">Đang tải nội dung</span>
      {variant === "product" ? (
        <div className="grid gap-6 md:grid-cols-2 md:gap-12">
          <Block className="aspect-square rounded-3xl" />
          <div className="space-y-4 md:pt-6">
            <Block className="h-5 w-32" />
            <Block className="h-10 w-4/5" />
            <Block className="h-20 w-full" />
            <Block className="h-12 w-48 rounded-full" />
          </div>
        </div>
      ) : (
        <>
          <Block className="h-10 w-56" />
          <Block className="h-11 w-full max-w-xl" />
          <ProductTiles />
          <ProductTiles />
        </>
      )}
    </div>
  );
}
