import type { Metadata } from "next";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Không tìm thấy trang" };

export default function NotFound() {
  return (
    <section className="container-page py-8 md:py-12">
      <div className="brand-panel flex flex-col items-center rounded-3xl px-6 py-12 text-center md:py-16">
        <span className="theme-emblem size-40 md:size-48" aria-hidden />
        <p className="mt-6 text-6xl font-bold text-primary-light md:text-7xl">404</p>
        <h1 className="mt-3 text-2xl font-bold md:text-3xl">Không tìm thấy trang</h1>
        <p className="mt-3 max-w-md text-white/80">
          Trang có thể đã được đổi tên hoặc gỡ bỏ. Bạn có thể về trang chủ hoặc xem danh mục sản
          phẩm.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button href="/" variant="accent">
            Về trang chủ
          </Button>
          <Button href="/cua-hang" variant="glass">
            Xem sản phẩm
          </Button>
        </div>
      </div>
    </section>
  );
}
