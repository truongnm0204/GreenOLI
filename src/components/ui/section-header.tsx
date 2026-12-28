import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";

type SectionHeaderProps = {
  title: string;
  description?: string;
  link?: { href: string; label: string };
  theme?: "light" | "dark";
  align?: "left" | "center";
  id?: string;
};

/** Tiêu đề section kèm biểu tượng của theme (lá hoặc hoa mai). */
export function SectionHeader({
  title,
  description,
  link,
  theme = "light",
  align = "left",
  id,
}: SectionHeaderProps) {
  const isDark = theme === "dark";
  return (
    <div className={cn("mb-5 md:mb-7", align === "center" && "text-center")}>
      <div className={cn("flex items-center gap-4", align === "center" ? "justify-center" : "justify-between")}>
        <h2
          id={id}
          className={cn(
            "section-title text-xl font-bold leading-tight text-balance md:text-3xl",
            isDark ? "text-primary-light" : "text-primary-dark",
          )}
        >
          {title}
        </h2>
        {link ? (
          <Link
            href={link.href}
            className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-primary-dark hover:underline"
          >
            {link.label}
            <ChevronRight className="size-4" aria-hidden />
          </Link>
        ) : null}
      </div>
      {description ? (
        <p className={cn("mt-2 text-sm md:text-base", isDark ? "text-white/80" : "text-text-muted")}>
          {description}
        </p>
      ) : null}
    </div>
  );
}
