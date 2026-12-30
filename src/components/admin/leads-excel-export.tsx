'use client';

import { Button, toast, useListQuery } from '@payloadcms/ui';
import { useState } from 'react';

import { LEAD_STATUS_OPTIONS } from '@/lib/lead-status';

const ENDPOINT = '/api/admin/export-leads';

const labelStyle = { display: 'grid', fontSize: '0.85rem', gap: '0.35rem' } as const;
const inputStyle = {
  background: 'var(--theme-input-bg)',
  border: '1px solid var(--theme-elevation-150)',
  borderRadius: 'var(--style-radius-s)',
  color: 'var(--theme-elevation-800)',
  font: 'inherit',
  height: '2.25rem',
  padding: '0 0.6rem',
} as const;

function saveFile(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  // Đợi trình duyệt bắt đầu tải rồi mới thu hồi URL.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Thanh "Xuất Excel" phía trên danh sách liên hệ. Để trống các ô = xuất tất cả. */
export function LeadsExcelExport() {
  const { query } = useListQuery();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  const search = query.search ?? '';
  const where = query.where && Object.keys(query.where).length ? JSON.stringify(query.where) : '';

  const download = async () => {
    setBusy(true);
    try {
      const params = new URLSearchParams();
      for (const [key, value] of Object.entries({ from, to, status, search, where })) {
        if (value) params.set(key, value);
      }
      const response = await fetch(`${ENDPOINT}?${params}`, { credentials: 'include' });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.error ?? `Máy chủ trả lỗi ${response.status}.`);
      }
      const name = /filename="(.+?)"/.exec(response.headers.get('Content-Disposition') ?? '')?.[1];
      saveFile(await response.blob(), name ?? 'lien-he-khach-hang.xlsx');
      toast.success('Đã xuất file Excel.');
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : 'Không xuất được file Excel.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section aria-label="Xuất danh sách liên hệ ra Excel" style={{ marginBottom: '1.5rem' }}>
      <div style={{ alignItems: 'end', display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
        <label style={labelStyle}>
          Từ ngày
          <input max={to || undefined} onChange={(event) => setFrom(event.target.value)} style={inputStyle} type="date" value={from} />
        </label>
        <label style={labelStyle}>
          Đến ngày
          <input min={from || undefined} onChange={(event) => setTo(event.target.value)} style={inputStyle} type="date" value={to} />
        </label>
        <label style={labelStyle}>
          Trạng thái
          <select onChange={(event) => setStatus(event.target.value)} style={inputStyle} value={status}>
            <option value="">Tất cả</option>
            {LEAD_STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <Button buttonStyle="primary" disabled={busy} margin={false} onClick={() => void download()} size="medium" type="button">
          {busy ? 'Đang xuất…' : 'Xuất Excel'}
        </Button>
      </div>
      <p style={{ color: 'var(--theme-elevation-500)', fontSize: '0.85rem', margin: '0.5rem 0 0' }}>
        {search || where
          ? 'File chỉ gồm các liên hệ khớp ô tìm kiếm và bộ lọc đang bật của danh sách, kết hợp với các ô ở trên.'
          : 'Để trống các ô để xuất tất cả liên hệ.'}
      </p>
    </section>
  );
}
