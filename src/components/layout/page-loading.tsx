import { cn } from "@/lib/cn";

const Block = ({ className }: { className: string }) => (
  <div className={cn("skeleton-block", className)} />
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

/** Màn chờ cho loading.tsx: khung xương cho trang chủ/cửa hàng/sản phẩm, biểu tượng theme cho trang khác. */
export function PageLoading({ variant = "page" }: { variant?: "page" | "home" | "catalog" | "product" }) {
  if (variant === "page") {
    return (
      <div
        className="brand-panel grid min-h-[calc(100dvh-68px)] place-content-center justify-items-center gap-7 p-6 text-center text-xl font-bold text-primary-light lg:min-h-[calc(100dvh-112px)]"
        role="status"
        data-page-loading
      >
        <span className="theme-emblem theme-emblem-loading size-54" />
        Đang chuẩn bị giải pháp xanh…
      </div>
    );
  }
  return (
    <div className="container-page min-h-[150dvh] space-y-6 py-8" role="status" data-page-loading>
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
      ) : variant === "home" ? (
        <>
          <Block className="h-[480px] w-full rounded-3xl" />
          <Block className="h-10 w-56" />
          <ProductTiles />
        </>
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
