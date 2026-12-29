import Link from "next/link";
import {
  FileText,
  Eye,
  BookOpen,
  Shield,
  Wrench,
  File,
} from "lucide-react";
import type { ProductAttachment } from "@/types/product";
import { DocumentViewButton } from "@/components/documents/document-view-button";
import { Card } from "@/components/ui/card";
import { isViewableDocument } from "@/lib/public-document";

const TYPE_META: Record<
  ProductAttachment["type"],
  { label: string; icon: typeof FileText }
> = {
  msds: { label: "MSDS", icon: Shield },
  catalogue: { label: "Catalogue", icon: BookOpen },
  manual: { label: "Hướng dẫn", icon: Wrench },
  technical: { label: "Kỹ thuật", icon: FileText },
  other: { label: "Tài liệu", icon: File },
};

function formatSize(bytes?: number): string | null {
  if (!bytes || bytes <= 0) return null;
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

type Props = {
  attachments: ProductAttachment[];
  productName: string;
};

/**
 * Danh sách tài liệu đính kèm (MSDS, catalogue…) trên trang SP: khách chỉ xem, không tải.
 */
export function ProductAttachments({ attachments, productName }: Props) {
  const list = (attachments ?? []).flatMap(({ document, ...rest }) =>
    document ? [{ ...rest, document }] : [],
  );
  if (!list.length) return null;

  return (
    <div className="space-y-4">
      <div className="max-w-3xl">
        <h2 className="text-2xl font-bold text-text-primary md:text-3xl">
          Tài liệu sản phẩm
        </h2>
        <p className="mt-1.5 text-sm text-text-muted md:text-base">
          MSDS, catalogue và hướng dẫn liên quan tới {productName}
        </p>
      </div>

      <ul className="grid gap-3 sm:grid-cols-2">
        {list.map((doc) => {
          const meta = TYPE_META[doc.type] ?? TYPE_META.other;
          const Icon = meta.icon;
          const size = formatSize(doc.document.fileSize);
          return (
            <li key={doc.id}>
              <Card className="flex h-full items-start gap-3 p-4 transition-shadow hover:shadow-ambient">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary-dark">
                  <Icon className="size-5" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
                    {meta.label}
                  </p>
                  <p className="mt-0.5 truncate font-semibold text-text-primary">
                    {doc.label}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                    {size ? (
                      <span className="text-text-muted">{size}</span>
                    ) : null}
                    {isViewableDocument(doc.document) ? (
                      <>
                        <span className="text-text-muted">PDF</span>
                        <DocumentViewButton
                          documentId={doc.document.id}
                          title={doc.label}
                          className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary-dark underline-offset-2 hover:underline"
                        >
                          <Eye className="size-4" aria-hidden />
                          Xem tài liệu
                        </DocumentViewButton>
                      </>
                    ) : (
                      <Link
                        href="/lien-he"
                        className="inline-flex min-h-11 items-center font-semibold text-primary-dark underline-offset-2 hover:underline"
                      >
                        Liên hệ để nhận tài liệu
                      </Link>
                    )}
                  </div>
                </div>
              </Card>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
