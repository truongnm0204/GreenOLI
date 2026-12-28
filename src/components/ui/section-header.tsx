import React from "react";
import { Leaf } from "lucide-react";
import { MotionWrapper } from "./motion-wrapper";
import { AnimatedText } from "@/components/motion/animated-text";
import { cn } from "@/lib/cn";

export interface SectionHeaderProps {
  eyebrow?: string;
  title?: string | React.ReactNode;
  theme?: "light" | "dark";
  align?: "left" | "center";
  className?: string;
  titleClassName?: string;
}

export function SectionHeader({
  eyebrow,
  title,
  theme = "light",
  align = "center",
  className,
  titleClassName,
}: SectionHeaderProps) {
  const isDark = theme === "dark";
  const isCenter = align === "center";

  return (
    <MotionWrapper 
      delay={0.1} 
      direction="up" 
      className={cn("mb-10 md:mb-16", !className?.includes("max-w-") && "max-w-4xl", isCenter ? "mx-auto flex flex-col items-center text-center" : "", className)}
    >
      {eyebrow ? (
        <div className={cn("flex items-center gap-2", title ? "mb-3 tet:hidden" : "", isCenter ? "justify-center" : "")}>
          <Leaf className={cn("size-5 tet:hidden", isDark ? "text-primary-light" : "text-secondary")} />
          {title ? (
            <p className={cn("font-bold text-sm md:text-base uppercase tracking-wider", isDark ? "text-primary-light" : "text-secondary")}>
              {eyebrow}
            </p>
          ) : (
            <h2 className={cn("section-title font-bold text-base md:text-lg uppercase tracking-wider tet:text-2xl tet:md:text-3xl tet:normal-case", isDark ? "text-primary-light" : "text-secondary")}>
              {eyebrow}
            </h2>
          )}
          <Leaf className={cn("size-5 transform scale-x-[-1] tet:hidden", isDark ? "text-primary-light" : "text-secondary")} />
        </div>
      ) : null}
      {title ? (
        <h2 className={cn(
          "section-title font-extrabold text-3xl md:text-4xl lg:text-5xl uppercase leading-tight drop-shadow-sm",
          "tet:font-bold tet:normal-case tet:text-2xl tet:md:text-3xl tet:lg:text-[2.1rem] tet:drop-shadow-none",
          isDark ? "text-white" : "text-primary-dark",
          titleClassName
        )}>
          {typeof title === "string" ? <AnimatedText text={title} /> : title}
        </h2>
      ) : null}
    </MotionWrapper>
  );
}
