import { NextResponse } from "next/server";

import { getDocumentManifest } from "@/lib/document-pages";

export const runtime = "nodejs";

/** GET /api/document-pages/:id — số trang và kích thước từng trang của tài liệu PDF. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const manifest = await getDocumentManifest(id);
    if (!manifest) return NextResponse.json({ error: "Không tìm thấy tài liệu." }, { status: 404 });
    return NextResponse.json(manifest, { headers: { "Cache-Control": "no-cache" } });
  } catch (error) {
    // File mất trên đĩa, PDF hỏng hoặc có mật khẩu.
    console.error(`[document-pages] Không mở được tài liệu ${id}:`, error);
    return NextResponse.json({ error: "Không mở được tài liệu." }, { status: 500 });
  }
}
