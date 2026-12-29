"use client";

import * as React from "react";
import type { TetEffectKind } from "./tet-effect-engine";

const START_DELAY_MS = 2500;

/**
 * Lớp hiệu ứng trang trí Tết. Mã vẽ chỉ tải sau khi trang đã tải xong và rảnh
 * (không ảnh hưởng LCP); chạy bản nhẹ khi thiết bị bật "giảm chuyển động".
 */
export function TetEffectCanvas({ kind }: { kind: TetEffectKind }) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stop: (() => void) | undefined;
    let timer = 0;
    let run = 0;

    const halt = () => {
      run += 1;
      window.clearTimeout(timer);
      window.removeEventListener("load", schedule);
      stop?.();
      stop = undefined;
    };
    const begin = async () => {
      const current = run;
      try {
        const { startTetEffect } = await import("./tet-effect-engine");
        if (current === run && canvasRef.current) {
          stop = startTetEffect(canvasRef.current, kind, reduced.matches);
        }
      } catch {
        // Mất mạng khi tải mã trang trí: bỏ qua, trang vẫn dùng bình thường.
      }
    };
    function schedule() {
      timer = window.setTimeout(begin, START_DELAY_MS);
    }
    const sync = () => {
      halt();
      if (document.readyState === "complete") schedule();
      else window.addEventListener("load", schedule, { once: true });
    };

    sync();
    reduced.addEventListener("change", sync);
    return () => {
      reduced.removeEventListener("change", sync);
      halt();
    };
  }, [kind]);

  return <canvas ref={canvasRef} className={`tet-effect tet-effect-${kind}`} aria-hidden />;
}
