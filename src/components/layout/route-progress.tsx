"use client";

import * as React from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { ROUTE_START_EVENT } from "@/lib/route-start-event";

/** Trang nhanh vẫn giữ thanh đủ lâu để mắt kịp thấy. */
const MIN_VISIBLE_MS = 450;
const MAX_VISIBLE_MS = 20_000;
const TICK_MS = 90;
const FADE_MS = 280;

/**
 * Thanh tiến trình khi chuyển trang. Chạy tới khi URL mới đã hiện và màn chờ
 * (loading.tsx, đánh dấu data-page-loading) đã nhường chỗ cho nội dung thật.
 */
export function RouteProgress() {
  const pathname = usePathname();
  const query = useSearchParams().toString();
  const current = query ? `${pathname}?${query}` : pathname;
  const shown = React.useRef(current);
  const commits = React.useRef(0);
  const [progress, setProgress] = React.useState<number | null>(null);

  React.useEffect(() => {
    shown.current = current;
    commits.current += 1;
  }, [current]);

  React.useEffect(() => {
    let ticker = 0;
    let fade = 0;

    const start = (event: Event) => {
      const target = new URL((event as CustomEvent<string>).detail, window.location.href);
      if (decodeURI(target.pathname + target.search) === decodeURI(shown.current)) return;
      window.clearInterval(ticker);
      window.clearTimeout(fade);
      const startedAt = performance.now();
      const commitsBefore = commits.current;
      let value = 0.12;
      setProgress(value);
      ticker = window.setInterval(() => {
        const elapsed = performance.now() - startedAt;
        const ready =
          commits.current > commitsBefore && !document.querySelector("[data-page-loading]");
        if ((ready && elapsed >= MIN_VISIBLE_MS) || elapsed >= MAX_VISIBLE_MS) {
          window.clearInterval(ticker);
          setProgress(1);
          fade = window.setTimeout(() => setProgress(null), FADE_MS);
          return;
        }
        value += (0.92 - value) * 0.12;
        setProgress(value);
      }, TICK_MS);
    };

    window.addEventListener(ROUTE_START_EVENT, start);
    return () => {
      window.removeEventListener(ROUTE_START_EVENT, start);
      window.clearInterval(ticker);
      window.clearTimeout(fade);
    };
  }, []);

  if (progress === null) return null;
  return (
    <div className="route-progress" data-done={progress === 1} role="progressbar" aria-label="Đang chuyển trang">
      <span style={{ transform: `scaleX(${progress})` }} />
    </div>
  );
}
