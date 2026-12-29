"use client";

import * as React from "react";
import { ZoomIn, ZoomOut } from "lucide-react";
import { cn } from "@/lib/cn";
import type { DocumentManifest } from "@/lib/document-pages";
import { DocumentPage } from "./document-page";

type Props = {
  documentId: string;
  title: string;
  /** Nút đặt thêm ở cuối thanh tiêu đề (vd. Đóng). */
  action?: React.ReactNode;
  className?: string;
};

const ZOOMED_IN = 2;

/** Trình xem tài liệu chỉ đọc: các trang là ảnh, không có nút tải và không lộ file gốc. */
export function DocumentViewer({ documentId, title, action, className }: Props) {
  const scrollerRef = React.useRef<HTMLDivElement>(null);
  const [manifest, setManifest] = React.useState<DocumentManifest | null>(null);
  const [failed, setFailed] = React.useState(false);
  const [zoom, setZoom] = React.useState(1);
  const endpoint = `/api/document-pages/${documentId}`;

  React.useEffect(() => {
    const controller = new AbortController();
    fetch(endpoint, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<DocumentManifest>;
      })
      .then(setManifest)
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [endpoint]);

  const toggleZoom = () => {
    const next = zoom === 1 ? ZOOMED_IN : 1;
    setZoom(next);
    // Giữ nguyên đoạn đang đọc sau khi các trang đổi kích thước.
    requestAnimationFrame(() => {
      const scroller = scrollerRef.current;
      if (scroller) scroller.scrollTop *= next / zoom;
    });
  };

  const pages = manifest?.pages ?? [];
  const ZoomIcon = zoom === 1 ? ZoomIn : ZoomOut;

  return (
    <div
      className={cn("flex min-h-0 select-none flex-col overflow-hidden bg-surface", className)}
      onContextMenu={(event) => event.preventDefault()}
    >
      <div className="flex items-center gap-2 border-b border-border-soft bg-surface-container px-4 py-2">
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold text-text-primary">{title}</div>
          {manifest ? (
            <div className="text-xs text-text-muted">{pages.length} trang · Chỉ xem trực tuyến</div>
          ) : null}
        </div>
        {manifest ? (
          <button
            type="button"
            onClick={toggleZoom}
            aria-label={zoom === 1 ? "Phóng to" : "Thu nhỏ"}
            className="grid size-11 shrink-0 place-items-center rounded-full text-text-primary hover:bg-surface-container-high"
          >
            <ZoomIcon className="size-5" aria-hidden />
          </button>
        ) : null}
        {action}
      </div>

      <div
        ref={scrollerRef}
        tabIndex={0}
        role="region"
        aria-label={`Nội dung tài liệu ${title}`}
        className="min-h-0 flex-1 overflow-auto p-3 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary sm:p-6"
      >
        {failed ? (
          <div role="alert" className="py-16 text-center text-sm text-text-muted">
            Chưa hiển thị được tài liệu này. Vui lòng liên hệ để được hỗ trợ.
          </div>
        ) : null}
        {!manifest && !failed ? (
          <div role="status" className="py-16 text-center text-sm text-text-muted">
            Đang mở tài liệu…
          </div>
        ) : null}
        <div
          className={cn("space-y-4", zoom === 1 && "mx-auto max-w-4xl")}
          style={{ width: `${zoom * 100}%` }}
        >
          {pages.map((page, index) => (
            <DocumentPage
              key={index}
              src={`${endpoint}/${index + 1}?v=${manifest?.version}`}
              width={page.width}
              height={page.height}
              label={`Trang ${index + 1}/${pages.length}`}
              scrollerRef={scrollerRef}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
