"use client";

import * as React from "react";
import { preload } from "react-dom";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { BannerImage } from "@/components/home/banner-image";
import { useBannerSlider } from "@/components/home/use-banner-slider";
import { Button } from "@/components/ui/button";
import type { BannerSlide } from "@/data/banners";
import { cn } from "@/lib/cn";
import { TetEffectCanvas } from "./tet-effect-canvas";
import { TetGoatScene } from "./tet-goat-scene";

/** Cỡ tiêu đề theo độ dài, để chữ admin nhập không tràn khung banner. */
const titleSize = ({ title, image }: BannerSlide) => {
  if (title.length > 24) return "small";
  return image || title.length > 16 ? "medium" : "large";
};

/** Slider đầu trang chủ. Slide 1 render sẵn từ server; ảnh slide khác chỉ tải khi rảnh. */
export function TetHero({ slides, fireworks }: { slides: BannerSlide[]; fireworks: boolean }) {
  for (const weight of [400, 700]) {
    preload(`/theme/tet/fonts/playfair-${weight}.woff2`, {
      as: "font",
      type: "font/woff2",
      crossOrigin: "anonymous",
    });
  }

  const { index, go, paused, setPaused, moved, idle, sectionProps } = useBannerSlider(slides.length);

  // Nút tạm dừng cũng dừng các hiệu ứng canvas (cánh đào, pháo hoa).
  React.useEffect(() => {
    document.documentElement.toggleAttribute("data-motion-paused", paused);
    return () => document.documentElement.removeAttribute("data-motion-paused");
  }, [paused]);

  return (
    <section
      className="tet-hero"
      aria-roledescription="carousel"
      aria-label="Giới thiệu Oli Xanh"
      data-paused={paused}
      {...sectionProps}
    >
      <div className="tet-hero-stage">
        {slides.map((item, i) => (
          <div
            key={item.id}
            className="tet-hero-scene"
            data-active={i === index}
            aria-hidden={i !== index}
          >
            {i > 0 && !idle ? null : item.image ? (
              <BannerImage
                slide={item}
                sizes="(max-width: 760px) 95vw, 62vw"
                priority={i === 0}
                className="tet-hero-photo"
              />
            ) : (
              <TetGoatScene active={i === index && !paused} />
            )}
          </div>
        ))}
        {fireworks ? <TetEffectCanvas kind="fireworks" /> : null}
      </div>

      <div className="tet-hero-copy-wrap">
        {/* Chữ của các slide xếp chồng cùng một ô để chuyển slide không đổi chiều cao banner. */}
        <div className="tet-hero-copies" aria-live={paused ? "polite" : "off"}>
          {slides.map((slide, i) => {
            const Heading = i === 0 ? "h1" : "h2";
            return (
              <div
                key={slide.id}
                className={cn("tet-hero-copy", moved && i === index && "tet-hero-copy-in")}
                data-active={i === index}
              >
                <span className="tet-hero-ornament" aria-hidden>
                  <span className="theme-mark" />
                </span>
                <Heading className="tet-hero-heading">
                  {slide.eyebrow} <strong data-size={titleSize(slide)}>{slide.title}</strong>
                </Heading>
                {slide.description ? <p>{slide.description}</p> : null}
                <div className="tet-hero-actions">
                  {slide.cta ? (
                    <Button href={slide.cta.href} variant="accent" className="h-12">
                      {slide.cta.label}
                    </Button>
                  ) : null}
                  {slide.secondaryCta ? (
                    <Button href={slide.secondaryCta.href} variant="glass" className="h-12">
                      {slide.secondaryCta.label}
                    </Button>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {slides.length > 1 ? (
        <div className="tet-hero-pager">
          <button type="button" aria-label="Slide trước" onClick={() => go(index - 1)}>
            <ChevronLeft className="size-4" aria-hidden />
          </button>
          {slides.map((item, i) => (
            <button
              key={item.id}
              type="button"
              className="tet-hero-dot"
              aria-label={`Slide ${i + 1}: ${item.eyebrow ?? ""} ${item.title}`}
              aria-current={i === index}
              onClick={() => go(i)}
            />
          ))}
          <button type="button" aria-label="Slide sau" onClick={() => go(index + 1)}>
            <ChevronRight className="size-4" aria-hidden />
          </button>
        </div>
      ) : null}
      <button
        type="button"
        className="tet-hero-pause"
        aria-label={paused ? "Bật chuyển động" : "Tạm dừng chuyển động"}
        onClick={() => setPaused((v) => !v)}
      >
        {paused ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}
      </button>
    </section>
  );
}
