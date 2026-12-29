"use client";

import * as React from "react";
import { DocumentViewer } from "./document-viewer";
import { useInView } from "./use-in-view";

/** Tài liệu PDF nhúng trong mô tả sản phẩm / bài viết; chỉ bắt đầu tải khi sắp cuộn tới. */
export function EmbeddedDocument({ documentId, title }: { documentId: string; title: string }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const inView = useInView(ref);

  return (
    <div
      ref={ref}
      className="not-prose my-6 h-[70vh] overflow-hidden rounded-xl border border-border-soft bg-surface"
    >
      {inView ? <DocumentViewer documentId={documentId} title={title} className="h-full" /> : null}
    </div>
  );
}
