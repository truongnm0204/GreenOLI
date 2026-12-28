"use client";

import { DefaultLoading } from "./default-loading";
import { useSiteTheme } from "./site-theme-provider";
import { TetLoading, type LoadingVariant } from "@/components/tet/tet-loading";

/** Màn chờ theo giao diện đang dùng — cho các file loading.tsx. */
export function SiteLoading({ variant = "page" }: { variant?: LoadingVariant }) {
  return useSiteTheme() === "tet" ? <TetLoading variant={variant} /> : <DefaultLoading />;
}
