"use client";

import * as React from "react";
import { preload } from "react-dom";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { TetEffectCanvas } from "./tet-effect-canvas";
import { TetGoatScene } from "./tet-goat-scene";
import { TET_SLIDES } from "./tet-slides";

const AUTOPLAY_MS = 7000;
const SWIPE_MIN_PX = 45;

/** Slider đầu trang chủ. Slide 1 render sẵn từ server; ảnh slide khác chỉ tải khi rảnh. */
export function TetHero({ fireworks }: { fireworks: boolean }) {
  for (const weight of [400, 700]) {
    preload(`/theme/tet/fonts/playfair-${weight}.woff2`, {
      as: "font",
      type: "font/woff2",
      crossOrigin: "anonymous",
    });
  }

  const [index, setIndex] = React.useState(0);
  const [paused, setPaused] = React.useState(false);
  const [held, setHeld] = React.useState(false);
  const [moved, setMoved] = React.useState(false);
  const [idle, setIdle] = React.useState(false);
  const touchX = React.useRef<number | null>(null);
  const slide = TET_SLIDES[index];

  const go = React.useCallback((next: number) => {
    setIdle(true);
    setMoved(true);
    setIndex((next + TET_SLIDES.length) % TET_SLIDES.length);
  }, []);

  React.useEffect(() => {
    const timer = window.setTimeout(() => setIdle(true), 3500);
    return () => window.clearTimeout(timer);
  }, []);

  // Nút tạm dừng cũng dừng các hiệu ứng canvas (cánh đào, pháo hoa).
  React.useEffect(() => {
    document.documentElement.toggleAttribute("data-motion-paused", paused);
    return () => document.documentElement.removeAttribute("data-motion-paused");
  }, [paused]);

  React.useEffect(() => {
    if (paused || held) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => {
      if (!document.hidden) go(index + 1);
    }, AUTOPLAY_MS);
    return () => window.clearTimeout(timer);
  }, [index, paused, held, go]);

  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchX.current;
    touchX.current = null;
    if (start === null) return;
    const delta = e.changedTouches[0].clientX - start;
    if (Math.abs(delta) > SWIPE_MIN_PX) go(index + (delta < 0 ? 1 : -1));
  };

  return (
    <section
      className="tet-hero"
      aria-roledescription="carousel"
      aria-label="Giới thiệu Oli Xanh"
      data-paused={paused}
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX;
      }}
      onTouchEnd={onTouchEnd}
    >
      <div className="tet-hero-stage">
        {TET_SLIDES.map((item, i) => (
          <div
            key={item.title}
            className="tet-hero-scene"
            data-active={i === index}
            aria-hidden={i !== index}
          >
            {!item.image ? (
              <TetGoatScene active={i === index && !paused} />
            ) : idle ? (
              <Image
                src={item.image}
                alt=""
                fill
                sizes="(max-width: 760px) 95vw, 62vw"
                className="tet-hero-photo"
              />
            ) : null}
          </div>
        ))}
        {fireworks ? <TetEffectCanvas kind="fireworks" /> : null}
      </div>

      <div className="tet-hero-copy-wrap">
        <div key={index} className={cn("tet-hero-copy", moved && "tet-hero-copy-in")} aria-live={paused ? "polite" : "off"}>
          <span className="tet-hero-ornament" aria-hidden>
            <span className="theme-mark" />
          </span>
          <h1>
            {slide.lead} <strong data-long={index > 0}>{slide.title}</strong>
          </h1>
          <p>{slide.description}</p>
          <div className="tet-hero-actions">
            <Button href={slide.cta.href} variant="accent" className="h-12">
              {slide.cta.label}
            </Button>
            {slide.secondaryCta ? (
              <Button href={slide.secondaryCta.href} variant="glass" className="h-12">
                {slide.secondaryCta.label}
              </Button>
            ) : null}
          </div>
        </div>
      </div>

      <div className="tet-hero-pager">
        <button type="button" aria-label="Slide trước" onClick={() => go(index - 1)}>
          <ChevronLeft className="size-4" aria-hidden />
        </button>
        {TET_SLIDES.map((item, i) => (
          <button
            key={item.title}
            type="button"
            className="tet-hero-dot"
            aria-label={`Slide ${i + 1}: ${item.lead} ${item.title}`}
            aria-current={i === index}
            onClick={() => go(i)}
          />
        ))}
        <button type="button" aria-label="Slide sau" onClick={() => go(index + 1)}>
          <ChevronRight className="size-4" aria-hidden />
        </button>
      </div>
      <button
        type="button"
        className={cn("tet-hero-pause", "motion-reduce:hidden")}
        aria-label={paused ? "Bật chuyển động" : "Tạm dừng chuyển động"}
        onClick={() => setPaused((v) => !v)}
      >
        {paused ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}
      </button>
    </section>
  );
}
