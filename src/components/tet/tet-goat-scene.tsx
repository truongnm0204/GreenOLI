"use client";

import * as React from "react";
import Image from "next/image";

const PETALS = [5, 38, 46, 53, 62, 71, 79, 88, 96];
const LANTERNS = ["left", "right"];
const SPARKLES = 16;

/** Chỉ bật khối dê 3D (WebGL) trên máy có chuột, đủ mạnh và không tiết kiệm dữ liệu. */
function canRunRelief(): boolean {
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean };
    deviceMemory?: number;
  };
  return (
    window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 1024px)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
    !nav.connection?.saveData &&
    (nav.deviceMemory ?? 8) > 2 &&
    nav.hardwareConcurrency > 2
  );
}

/** Cảnh xuân: núi, trống đồng, đèn lồng, dê vàng, cánh mai. Tọa độ theo khung 2042x770. */
export function TetGoatScene({ active }: { active: boolean }) {
  const idolRef = React.useRef<HTMLDivElement>(null);
  const reliefRef = React.useRef<{ setActive(v: boolean): void; destroy(): void } | null>(null);
  const activeRef = React.useRef(active);
  const [decorated, setDecorated] = React.useState(false);

  // Hiệu ứng trang trí chỉ chạy sau khi trang đã tải xong, không tranh băng thông với LCP.
  React.useEffect(() => {
    let cancelled = false;
    const start = async () => {
      setDecorated(true);
      if (!idolRef.current || !canRunRelief()) return;
      try {
        const { mountGoatRelief } = await import("./goat-relief");
        if (cancelled || !idolRef.current) return;
        const relief = await mountGoatRelief(idolRef.current);
        if (cancelled) relief?.destroy();
        else {
          reliefRef.current = relief;
          relief?.setActive(activeRef.current);
        }
      } catch {
        // Không có WebGL: giữ ảnh dê tĩnh với chuyển động CSS.
      }
    };
    const timer = window.setTimeout(start, 2200);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      reliefRef.current?.destroy();
      reliefRef.current = null;
    };
  }, []);

  React.useEffect(() => {
    activeRef.current = active;
    reliefRef.current?.setActive(active);
  }, [active]);

  return (
    <>
      <div className="tet-hero-land tet-ambient">
        <Image
          src="/theme/tet/spring-valley-backdrop.webp"
          alt=""
          fill
          priority
          sizes="(max-width: 760px) 120vw, 96vw"
          className="tet-hero-valley"
        />
        {/* SVG tĩnh, không cần tối ưu ảnh. */}
        <Image
          src="/theme/tet/bronze-drum.svg"
          alt=""
          width={430}
          height={430}
          unoptimized
          loading="eager"
          className="tet-hero-drum"
        />
        {LANTERNS.map((side) => (
          <Image
            key={side}
            src={`/theme/tet/red-lantern-${side}.webp`}
            alt=""
            width={95}
            height={248}
            unoptimized
            loading="eager"
            className={`tet-hero-lantern tet-hero-lantern-${side}`}
          />
        ))}
        <div ref={idolRef} className="tet-hero-idol">
          <Image
            src="/theme/tet/golden-goat.webp"
            alt="Dê vàng đón xuân Đinh Mùi trên nền trống đồng"
            fill
            priority
            sizes="(max-width: 760px) 78vw, 46vw"
          />
        </div>
      </div>
      {decorated ? (
        <div className="tet-hero-petals tet-ambient" aria-hidden>
          {PETALS.map((x, i) => (
            <i
              key={x}
              style={{
                left: `${x}%`,
                animationDuration: `${9 + ((i * 5) % 7)}s`,
                animationDelay: `${(i * 3.7) % 11}s`,
                ["--drift" as never]: `${i % 2 ? -70 : 54}px`,
              }}
            />
          ))}
          {Array.from({ length: SPARKLES }, (_, i) => (
            <b
              key={i}
              style={{
                left: `${(i * 41 + 4) % 99}%`,
                top: `${i % 3 === 1 ? 75 + (i % 19) : 6 + ((i * 11) % 80)}%`,
                animationDelay: `${i * 0.25}s`,
              }}
            />
          ))}
        </div>
      ) : null}
    </>
  );
}
