"use client";

import * as React from "react";
import { MotionConfig } from "framer-motion";
import { DEFAULT_SITE_THEME, type SiteTheme } from "@/lib/site-theme-options";

const SiteThemeContext = React.createContext<SiteTheme>(DEFAULT_SITE_THEME);

/** Cho client component (kể cả loading.tsx) biết giao diện đang dùng. */
export const useSiteTheme = () => React.useContext(SiteThemeContext);

export function SiteThemeProvider({
  theme,
  children,
}: {
  theme: SiteTheme;
  children: React.ReactNode;
}) {
  return (
    <SiteThemeContext.Provider value={theme}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </SiteThemeContext.Provider>
  );
}
