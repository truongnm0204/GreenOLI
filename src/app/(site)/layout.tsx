import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import Script from "next/script";
import "@/app/globals.css";
import "@/app/theme-tet.css";
import { preload } from "react-dom";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { FloatingSocialPanel } from "@/components/layout/floating-social-panel";
import { ScrollProgress } from "@/components/layout/scroll-progress";
import { SiteThemeProvider } from "@/components/theme/site-theme-provider";
import { GaScripts } from "@/components/analytics/ga-scripts";
import { SITE_CONFIG } from "@/data/site-config";
import { getAllCategories } from "@/data/categories";
import { getAllBrands } from "@/data/brands";
import { getActiveTheme } from "@/lib/site-theme";
import { SITE_THEMES } from "@/lib/site-theme-options";
import { organizationSchema, websiteSchema } from "@/lib/json-ld";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-be-vietnam-pro",
  display: "swap",
  // Không preload: giao diện Tết dùng font khác, preload ở đây sẽ tải thừa.
  preload: false,
});

const TET_FONTS = ["inter-400", "inter-700", "playfair-400", "playfair-700"];

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: {
    default: `${SITE_CONFIG.name} – ${SITE_CONFIG.tagline}`,
    template: `%s | ${SITE_CONFIG.name}`,
  },
  description: SITE_CONFIG.description,
  applicationName: SITE_CONFIG.name,
  authors: [{ name: SITE_CONFIG.name, url: SITE_CONFIG.url }],
  keywords: [
    "Oli Xanh",
    "GreenOLI",
    "kiểm soát côn trùng",
    "kiểm soát mối",
    "kiểm soát chuột",
    "kiểm soát muỗi",
    "hóa chất kiểm soát côn trùng",
    "thiết bị kiểm soát côn trùng",
    "giải pháp ESG",
    "phân phối phía Bắc",
  ],
  openGraph: {
    type: "website",
    locale: SITE_CONFIG.locale,
    siteName: SITE_CONFIG.name,
    url: SITE_CONFIG.url,
  },
  twitter: { card: "summary_large_image" },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/icon.svg",
  },
};

export async function generateViewport(): Promise<Viewport> {
  const activeTheme = await getActiveTheme();
  return {
    themeColor: SITE_THEMES.find((t) => t.value === activeTheme)?.browserColor,
    width: "device-width",
    initialScale: 1,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [categories, brands, theme] = await Promise.all([
    getAllCategories(),
    getAllBrands(),
    getActiveTheme(),
  ]);
  if (theme === "tet") {
    for (const font of TET_FONTS) {
      preload(`/theme/tet/fonts/${font}.woff2`, {
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous",
      });
    }
  }
  const navCategories = categories.map((c) => ({
    slug: c.slug,
    name: c.name,
    shortName: c.shortName,
    tagline: c.tagline,
  }));
  const navBrands = brands.map((b) => ({
    slug: b.slug,
    name: b.name,
    tagline: b.tagline,
  }));

  return (
    <html lang="vi" className={beVietnamPro.variable} data-theme={theme}>
      <body className="min-h-screen bg-surface text-text-primary antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
        >
          Bỏ qua điều hướng, tới nội dung chính
        </a>
        <GaScripts />
        <SiteThemeProvider theme={theme}>
        <SiteHeader categories={navCategories} brands={navBrands} />
        <main id="main-content" className="pt-[var(--header-h,76px)]" tabIndex={-1}>
          {children}
        </main>
        <SiteFooter categories={navCategories} />
        <FloatingSocialPanel />
        </SiteThemeProvider>
        <Script
          id="ld-organization"
          type="application/ld+json"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema()),
          }}
        />
        <Script
          id="ld-website"
          type="application/ld+json"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteSchema()),
          }}
        />
        <ScrollProgress />
      </body>
    </html>
  );
}
