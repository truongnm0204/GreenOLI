import * as React from "react";

const AUTOPLAY_MS = 7000;
const SWIPE_MIN_PX = 45;
const PRELOAD_DELAY_MS = 3500;

/** Điều khiển slider đầu trang chủ: tự chạy, vuốt, tạm dừng khi rê chuột hoặc focus. */
export function useBannerSlider(count: number) {
  const [current, setCurrent] = React.useState(0);
  const [paused, setPaused] = React.useState(false);
  const [held, setHeld] = React.useState(false);
  const [moved, setMoved] = React.useState(false);
  /** Trang đã rảnh: được phép tải ảnh của các slide sau. */
  const [idle, setIdle] = React.useState(false);
  const touchX = React.useRef<number | null>(null);
  // Số slide có thể giảm khi trang tự làm mới dữ liệu.
  const index = current % count;

  const go = React.useCallback(
    (next: number) => {
      if (count < 2) return;
      setIdle(true);
      setMoved(true);
      setCurrent((next + count) % count);
    },
    [count],
  );

  React.useEffect(() => {
    const timer = window.setTimeout(() => setIdle(true), PRELOAD_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);

  React.useEffect(() => {
    if (paused || held) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => {
      if (!document.hidden) go(index + 1);
    }, AUTOPLAY_MS);
    return () => window.clearTimeout(timer);
  }, [index, paused, held, go]);

  const sectionProps = {
    onMouseEnter: () => setHeld(true),
    onMouseLeave: () => setHeld(false),
    onFocus: () => setHeld(true),
    onBlur: () => setHeld(false),
    onTouchStart: (e: React.TouchEvent) => {
      touchX.current = e.touches[0].clientX;
    },
    onTouchEnd: (e: React.TouchEvent) => {
      const start = touchX.current;
      touchX.current = null;
      if (start === null) return;
      const delta = e.changedTouches[0].clientX - start;
      if (Math.abs(delta) > SWIPE_MIN_PX) go(index + (delta < 0 ? 1 : -1));
    },
  };

  return { index, go, paused, setPaused, moved, idle, sectionProps };
}
