"use client";

import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { BannerSlide } from "@/data/banners";
import { cn } from "@/lib/cn";
import { BannerImage } from "./banner-image";
import { useBannerSlider } from "./use-banner-slider";

const PAGER_BUTTON =
  "grid size-9 place-items-center rounded-full hover:bg-primary/15 focus-visible:outline-2 focus-visible:outline-primary-dark";

/** Banner trang chủ của giao diện Mặc định; giao diện Tết dùng TetHero. */
export function HomeBanner({ slides }: { slides: BannerSlide[] }) {
  const { index, go, paused, setPaused, idle, sectionProps } = useBannerSlider(slides.length);
  const many = slides.length > 1;

  return (
    <section
      className={cn(
        "relative isolate mx-auto flex min-h-[480px] w-[95%] max-w-[1620px] items-center justify-center overflow-hidden rounded-[26px] px-5 py-12 text-center md:h-[clamp(456px,36.7vw,623px)] md:w-[96%] md:rounded-[32px]",
        many && "pb-20",
      )}
      aria-roledescription={many ? "carousel" : undefined}
      aria-label={many ? "Giới thiệu Oli Xanh" : undefined}
      {...sectionProps}
    >
      {slides.map((slide, i) => (
        <div
          key={slide.id}
          className={cn(
            "absolute inset-0 -z-10 transition-opacity duration-700",
            i !== index && "opacity-0",
          )}
          aria-hidden
        >
          {i === 0 || idle ? (
            <BannerImage slide={slide} sizes="96vw" priority={i === 0} className="object-cover" />
          ) : null}
        </div>
      ))}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_45%,#ffffffd9_20%,#ffffff40_70%)]" />

      {/* Các slide xếp chồng cùng một ô: chiều cao bằng slide dài nhất, chuyển slide không xô trang. */}
      <div className="grid max-w-3xl items-center" aria-live={paused ? "polite" : "off"}>
        {slides.map((slide, i) => {
          const Heading = i === 0 ? "h1" : "h2";
          return (
            <div
              key={slide.id}
              className={cn(
                "col-start-1 row-start-1 transition-opacity duration-500",
                i !== index && "invisible opacity-0",
              )}
            >
              {slide.eyebrow ? (
                <p className="font-semibold text-primary-dark">{slide.eyebrow}</p>
              ) : null}
              <Heading className="mt-3 text-[1.9rem] font-bold leading-tight text-primary-dark text-balance md:text-5xl md:leading-[1.15]">
                {slide.title}
              </Heading>
              {slide.description ? (
                <p className="mx-auto mt-4 max-w-2xl text-text-primary text-balance md:text-lg">
                  {slide.description}
                </p>
              ) : null}
              {slide.cta || slide.secondaryCta ? (
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  {slide.cta ? (
                    <Button href={slide.cta.href} className="h-12">
                      {slide.cta.label}
                    </Button>
                  ) : null}
                  {slide.secondaryCta ? (
                    <Button
                      href={slide.secondaryCta.href}
                      variant="outline"
                      className="h-12 bg-white/80"
                    >
                      {slide.secondaryCta.label}
                    </Button>
                  ) : null}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      {many ? (
        <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center rounded-full bg-white/90 p-0.5 text-primary-dark shadow-ambient">
          <button
            type="button"
            className={PAGER_BUTTON}
            aria-label="Slide trước"
            onClick={() => go(index - 1)}
          >
            <ChevronLeft className="size-4" aria-hidden />
          </button>
          {slides.map((slide, i) => (
            <button
              key={slide.id}
              type="button"
              className="grid h-9 min-w-6 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-primary-dark"
              aria-label={`Slide ${i + 1}: ${slide.title}`}
              aria-current={i === index}
              onClick={() => go(i)}
            >
              <span
                className={cn(
                  "h-1.5 rounded-full",
                  i === index ? "w-6 bg-primary-dark" : "w-1.5 bg-primary-dark/40",
                )}
              />
            </button>
          ))}
          <button
            type="button"
            className={PAGER_BUTTON}
            aria-label="Slide sau"
            onClick={() => go(index + 1)}
          >
            <ChevronRight className="size-4" aria-hidden />
          </button>
          <button
            type="button"
            className={cn(PAGER_BUTTON, "motion-reduce:hidden")}
            aria-label={paused ? "Tự chuyển slide" : "Dừng tự chuyển slide"}
            onClick={() => setPaused((v) => !v)}
          >
            {paused ? (
              <Play className="size-4" aria-hidden />
            ) : (
              <Pause className="size-4" aria-hidden />
            )}
          </button>
        </div>
      ) : null}
    </section>
  );
}
