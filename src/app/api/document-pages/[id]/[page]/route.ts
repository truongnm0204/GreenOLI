import { NextResponse, type NextRequest } from "next/server";

import { getDocumentPageImage } from "@/lib/document-pages";

export const runtime = "nodejs";

/** GET /api/document-pages/:id/:page?v=<version> — ảnh WebP của một trang (tính từ 1). */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; page: string }> },
) {
  const { id, page } = await params;
  try {
    const result = /^\d{1,5}$/.test(page) ? await getDocumentPageImage(id, Number(page)) : null;
    if (!result) return NextResponse.json({ error: "Không tìm thấy trang." }, { status: 404 });

    // Chỉ cho giữ lâu khi URL đúng phiên bản hiện tại, tránh giữ nhầm trang của file đã thay.
    const isCurrent = req.nextUrl.searchParams.get("v") === result.version;
    return new NextResponse(new Uint8Array(result.image), {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": isCurrent ? "public, max-age=31536000, immutable" : "no-cache",
      },
    });
  } catch (error) {
    console.error(`[document-pages] Không render được tài liệu ${id} trang ${page}:`, error);
    return NextResponse.json({ error: "Không hiển thị được trang." }, { status: 500 });
  }
}
