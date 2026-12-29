"use client";

import * as React from "react";
import { X } from "lucide-react";
import { DocumentViewer } from "./document-viewer";

type Props = {
  documentId: string;
  title: string;
  className?: string;
  children: React.ReactNode;
};

/** Nút mở tài liệu trong hộp thoại xem. <dialog> tự lo giữ focus, phím Esc và lớp trên cùng. */
export function DocumentViewButton({ documentId, title, className, children }: Props) {
  const dialogRef = React.useRef<HTMLDialogElement>(null);
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    if (!open) return;
    dialogRef.current?.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  const close = () => dialogRef.current?.close();

  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}>
        {children}
      </button>
      {open ? (
        <dialog
          ref={dialogRef}
          aria-label={title}
          onClose={() => setOpen(false)}
          onClick={(event) => {
            if (event.target === event.currentTarget) close();
          }}
          className="m-auto h-dvh max-h-none w-full max-w-none overflow-hidden bg-surface text-text-primary backdrop:bg-black/70 md:h-[92dvh] md:max-w-5xl md:rounded-2xl"
        >
          <DocumentViewer
            documentId={documentId}
            title={title}
            className="h-full"
            action={
              <button
                type="button"
                onClick={close}
                aria-label="Đóng"
                className="grid size-11 shrink-0 place-items-center rounded-full text-text-primary hover:bg-surface-container-high"
              >
                <X className="size-5" aria-hidden />
              </button>
            }
          />
        </dialog>
      ) : null}
    </>
  );
}
