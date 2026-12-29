"use client";

import * as React from "react";
import { useInView } from "./use-in-view";

type Props = {
  src: string;
  width: number;
  height: number;
  label: string;
  scrollerRef: React.RefObject<HTMLElement | null>;
};

/**
 * Một trang tài liệu, chỉ tải khi sắp cuộn tới. Vẽ bằng ảnh nền thay vì <img>/<canvas>
 * để trình duyệt không có lệnh "Lưu ảnh", không kéo thả hay nhấn giữ để lưu được.
 */
export function DocumentPage({ src, width, height, label, scrollerRef }: Props) {
  const ref = React.useRef<HTMLDivElement>(null);
  const inView = useInView(ref, scrollerRef);
  const [status, setStatus] = React.useState<"loading" | "ready" | "error">("loading");

  React.useEffect(() => {
    if (!inView || status !== "loading") return;
    const image = new Image();
    image.onload = () => setStatus("ready");
    image.onerror = () => setStatus("error");
    image.src = src;
    return () => {
      image.onload = image.onerror = null;
    };
  }, [inView, src, status]);

  return (
    <div
      ref={ref}
      className="relative w-full overflow-hidden rounded-md bg-white bg-cover shadow-ambient ring-1 ring-border-soft"
      style={{
        aspectRatio: `${width} / ${height}`,
        backgroundImage: status === "ready" ? `url("${src}")` : undefined,
      }}
      role={status === "error" ? undefined : "img"}
      aria-label={status === "error" ? undefined : label}
      aria-busy={status === "loading"}
    >
      {status === "loading" ? (
        <div className="absolute inset-0 animate-pulse bg-surface-container" />
      ) : null}
      {status === "error" ? (
        <div className="absolute inset-0 grid place-content-center gap-2 p-4 text-center text-sm text-text-muted">
          Không tải được {label.toLowerCase()}.
          <button
            type="button"
            onClick={() => setStatus("loading")}
            className="font-semibold text-primary-dark underline underline-offset-2"
          >
            Thử lại
          </button>
        </div>
      ) : null}
    </div>
  );
}
