'use client';

import { Button, toast } from '@payloadcms/ui';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';

import { CHUNK_BYTES, MAX_EXCEL_MB, MAX_ZIP_MB } from '@/lib/product-import/limits';
import type { ImportResult } from '@/lib/product-import/types';
import { ProductExcelImportResult } from './product-excel-import-result';

type StreamEvent =
  | { type: 'progress'; message: string }
  | { type: 'result'; result: ImportResult }
  | { type: 'error'; error: string };

const ENDPOINT = '/api/admin/import-products';

async function assertOk(response: Response) {
  if (response.ok) return;
  const body = await response.json().catch(() => null);
  throw new Error(body?.error ?? `Máy chủ trả lỗi ${response.status}.`);
}

/** Gửi file ZIP thành từng phần, trả về mã để tham chiếu khi nhập. */
async function uploadZip(zip: File, onProgress: (message: string) => void) {
  if (!zip.name.toLowerCase().endsWith('.zip')) throw new Error(`File "${zip.name}" phải có đuôi .zip.`);
  if (zip.size > MAX_ZIP_MB * 1024 * 1024) throw new Error(`File "${zip.name}" vượt quá ${MAX_ZIP_MB} MB.`);
  // crypto.randomUUID chỉ có trên HTTPS/localhost.
  const hex = [...crypto.getRandomValues(new Uint8Array(16))].map((byte) => byte.toString(16).padStart(2, '0')).join('');
  const id = hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5');
  for (let offset = 0; offset < zip.size; offset += CHUNK_BYTES) {
    onProgress(`Đang tải ảnh lên… ${Math.round((offset / zip.size) * 100)}%`);
    await assertOk(
      await fetch(`${ENDPOINT}?id=${id}&offset=${offset}`, {
        body: zip.slice(offset, offset + CHUNK_BYTES),
        credentials: 'include',
        headers: { 'Content-Type': 'application/octet-stream' },
        method: 'PUT',
      }),
    );
  }
  return id;
}

/** Đọc phản hồi NDJSON, gọi onProgress cho từng bước và trả về kết quả cuối. */
async function readResult(response: Response, onProgress: (message: string) => void) {
  await assertOk(response);
  if (!response.body) throw new Error('Máy chủ không trả dữ liệu.');
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let pending = '';
  for (;;) {
    const { done, value } = await reader.read();
    pending += value ?? '';
    const lines = pending.split('\n');
    pending = lines.pop() ?? '';
    for (const line of lines) {
      const event = JSON.parse(line) as StreamEvent;
      if (event.type === 'progress') onProgress(event.message);
      else if (event.type === 'error') throw new Error(event.error);
      else return event.result;
    }
    if (done) throw new Error('Mất kết nối trước khi nhập xong. Tải lại trang để xem dữ liệu đã nhập.');
  }
}

const labelStyle = { display: 'flex', flexDirection: 'column', gap: '0.35rem' } as const;
const hintStyle = { color: 'var(--theme-elevation-500)', fontSize: '0.85rem', margin: 0 } as const;

/** Khung "Nhập từ Excel" phía trên danh sách sản phẩm. */
export function ProductExcelImport() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [open, setOpen] = useState(false);
  const [progress, setProgress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ImportResult | null>(null);
  const busy = progress !== null;

  const run = async (dryRun: boolean) => {
    if (!formRef.current?.reportValidity()) return;
    const body = new FormData(formRef.current);
    body.set('dryRun', String(dryRun));
    setError(null);
    setResult(null);
    setProgress('Đang tải file lên…');
    try {
      const zip = body.get('images');
      body.delete('images');
      if (zip instanceof File && zip.size) body.set('imagesId', await uploadZip(zip, setProgress));
      setProgress('Đang đọc file…');
      const response = await fetch(ENDPOINT, { method: 'POST', body, credentials: 'include' });
      const next = await readResult(response, setProgress);
      setResult(next);
      if (!dryRun && !next.fatalErrors.length) {
        toast.success('Đã nhập xong file Excel.');
        router.refresh();
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không nhập được file.');
    } finally {
      setProgress(null);
    }
  };

  if (!open) {
    return (
      <Button buttonStyle="secondary" onClick={() => setOpen(true)} size="small" type="button">
        Nhập từ Excel
      </Button>
    );
  }

  return (
    <section
      aria-label="Nhập sản phẩm từ Excel"
      style={{
        border: '1px solid var(--theme-elevation-150)',
        borderRadius: 'var(--style-radius-m)',
        display: 'grid',
        gap: '1rem',
        marginBottom: '1.5rem',
        padding: '1.25rem',
      }}
    >
      <h2 style={{ fontSize: '1.1rem', margin: 0 }}>Nhập sản phẩm từ Excel</h2>
      <p style={hintStyle}>
        Sản phẩm trùng slug được cập nhật, slug mới được tạo thêm. Ô trống không xoá nội dung đang có. Các sheet thông số, thẻ,
        chứng nhận, quy cách (nếu có trong file) thay toàn bộ danh sách cũ. Không sản phẩm nào bị xoá.
      </p>
      <div>
        <Button buttonStyle="secondary" el="anchor" margin={false} size="small" url={`${ENDPOINT}/template`}>
          Tải file Excel mẫu
        </Button>
        <p style={{ ...hintStyle, marginTop: '0.35rem' }}>
          File mẫu có sẵn 37 sản phẩm đang bán. Sửa hoặc thêm dòng rồi chọn lại file ở ô bên dưới.
        </p>
      </div>
      <form onSubmit={(event) => event.preventDefault()} ref={formRef} style={{ display: 'grid', gap: '1rem' }}>
        <label style={labelStyle}>
          <strong>File Excel (.xlsx, tối đa {MAX_EXCEL_MB} MB)</strong>
          <input accept=".xlsx" disabled={busy} name="excel" required type="file" />
        </label>
        <label style={labelStyle}>
          <strong>
            Ảnh (.zip, tối đa {MAX_ZIP_MB} MB, không bắt buộc)
          </strong>
          <input accept=".zip" disabled={busy} name="images" type="file" />
          <span style={hintStyle}>
            Tên file ảnh trong ZIP phải giống tên ghi trong Excel. Ảnh được nén sang WebP. Ảnh đã có trong CMS thì không cần gửi lại.
          </span>
        </label>
      </form>
      <div style={{ alignItems: 'center', display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
        <Button buttonStyle="secondary" disabled={busy} margin={false} onClick={() => void run(true)} size="small" type="button">
          Kiểm tra trước
        </Button>
        <Button buttonStyle="primary" disabled={busy} margin={false} onClick={() => void run(false)} size="small" type="button">
          Nhập vào CMS
        </Button>
        <Button buttonStyle="subtle" disabled={busy} margin={false} onClick={() => setOpen(false)} size="small" type="button">
          Đóng
        </Button>
      </div>
      <div aria-live="polite">
        {progress ? <p style={{ margin: 0 }}>{progress}</p> : null}
        {error ? <p style={{ color: 'var(--theme-error-500)', margin: 0 }}>{error}</p> : null}
        {result ? <ProductExcelImportResult result={result} /> : null}
      </div>
    </section>
  );
}
