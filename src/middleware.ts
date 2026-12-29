import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { encodeListingFilters } from "@/lib/listing-filters";

/** /cua-hang, /cua-hang/<danh-mục>, /cua-hang/hang/<hãng> */
const SHOP_LISTING = /^\/cua-hang(?:\/hang)?(?:\/[^/]+)?$/;
/** Đường dẫn nội bộ của rewrite bên dưới, không có link nào trỏ tới. */
const INTERNAL_LISTING = /^\/cua-hang\/(?:.+\/)?tat-ca(?:\/|$)/;

/** Next so khớp file trong public/ sau khi giải mã %xx, nên phải giải mã trước khi kiểm tra. */
function isDocumentFile(pathname: string) {
  try {
    return /^\/+documents(?:\/|$)/i.test(decodeURIComponent(pathname));
  } catch {
    return false;
  }
}

/**
 * Trang danh sách -> bản ISR `/tat-ca` (nhẹ CPU hơn nhiều vì không render lại mỗi request).
 * Có ?q=, ?page=... thì bộ lọc được gói vào đường dẫn: `/tat-ca/<bộ lọc>`.
 */
function nextOrStaticListing(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  if (!SHOP_LISTING.test(pathname)) return NextResponse.next();
  const filters = encodeListingFilters(searchParams);
  if (filters === null) return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = filters ? `${pathname}/tat-ca/${filters}` : `${pathname}/tat-ca`;
  url.search = "";
  return NextResponse.rewrite(url);
}

/**
 * Security headers for public storefront only.
 * Payload admin + API + static media are excluded — Lexical upload/paste
 * uses blob:, data:, and dynamic fetches that a strict CSP would break.
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // File gốc của tài liệu nằm trong public/ nhưng khách chỉ được xem qua /api/document-pages.
  if (isDocumentFile(pathname)) return new NextResponse(null, { status: 404 });

  // Never attach CSP to admin / API / Next internals / uploaded assets.
  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/media")
  ) {
    const passthrough = NextResponse.next();
    // Still set mild headers on API responses where useful.
    if (pathname.startsWith("/api")) {
      passthrough.headers.set("X-Content-Type-Options", "nosniff");
    }
    return passthrough;
  }

  // Chặn gọi thẳng: mỗi chuỗi lọc rác sẽ thành một trang ISR, đẩy trang thật ra khỏi cache.
  if (INTERNAL_LISTING.test(pathname)) return new NextResponse(null, { status: 404 });

  const res = nextOrStaticListing(request);

  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("X-Frame-Options", "SAMEORIGIN");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  );
  res.headers.set("X-DNS-Prefetch-Control", "on");

  if (
    request.nextUrl.protocol === "https:" ||
    request.headers.get("x-forwarded-proto") === "https"
  ) {
    res.headers.set(
      "Strict-Transport-Security",
      "max-age=63072000; includeSubDomains; preload",
    );
  }

  // Storefront CSP only (not admin). Allow GA, Maps, YT/Vimeo, self media.
  const csp = [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'self'",
    "form-action 'self'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data: https://fonts.gstatic.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://www.google-analytics.com",
    "connect-src 'self' https://www.google-analytics.com https://region1.google-analytics.com https://www.googletagmanager.com",
    "frame-src 'self' https://www.google.com https://maps.google.com https://www.youtube.com https://www.youtube-nocookie.com https://player.vimeo.com",
    "media-src 'self' blob: https:",
  ].join("; ");

  res.headers.set("Content-Security-Policy", csp);

  return res;
}

export const config = {
  matcher: [
    // Dòng dưới bỏ qua .txt, .png...; tài liệu đuôi gì cũng phải chặn.
    "/documents/:path*",
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml|woff2?)$).*)",
  ],
};
