/**
 * Khách chỉ được XEM tài liệu dạng ảnh từng trang (/api/document-pages), không được nhận file gốc.
 * Mọi dữ liệu tài liệu đưa ra trang public phải đi qua đây để URL file gốc không lọt vào HTML.
 */

export type PublicDocument = {
  id: string;
  filename?: string;
  mimeType?: string;
  fileSize?: number;
};

/** Chỉ PDF render được thành ảnh; Word/Excel thì khách liên hệ để nhận. */
export const isViewableDocument = (doc: Pick<PublicDocument, "mimeType">): boolean =>
  doc.mimeType === "application/pdf";

/** Record `documents` đã populate → phần được phép công khai; null nếu chỉ còn id. */
export function toPublicDocument(value: unknown): PublicDocument | null {
  if (!value || typeof value !== "object" || !("id" in value)) return null;
  const doc = value as {
    id: string | number;
    filename?: string | null;
    mimeType?: string | null;
    filesize?: number | null;
  };
  return {
    id: String(doc.id),
    filename: doc.filename ?? undefined,
    mimeType: doc.mimeType ?? undefined,
    fileSize: doc.filesize ?? undefined,
  };
}

/** Thay mọi tài liệu nhúng trong nội dung Lexical (kể cả trong block) bằng bản công khai. */
export function withPublicDocuments<T>(content: T): T {
  if (Array.isArray(content)) return content.map(withPublicDocuments) as T;
  if (!content || typeof content !== "object") return content;

  const node = content as Record<string, unknown>;
  if (node.relationTo === "documents" && "value" in node) {
    return { ...node, value: toPublicDocument(node.value) } as T;
  }
  return Object.fromEntries(
    Object.entries(node).map(([key, value]) => [key, withPublicDocuments(value)]),
  ) as T;
}
