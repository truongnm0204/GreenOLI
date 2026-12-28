import type { ImportItem, ImportResult } from '@/lib/product-import/types';

const TYPE_LABELS = { product: 'Sản phẩm', category: 'Danh mục', brand: 'Hãng' } as const;
const errorColor = { color: 'var(--theme-error-500)' } as const;
const cell = { borderBottom: '1px solid var(--theme-elevation-100)', padding: '0.4rem 0.6rem', textAlign: 'left' } as const;

function List({ title, lines }: { title: string; lines: string[] }) {
  if (!lines.length) return null;
  return (
    <details>
      <summary style={{ cursor: 'pointer' }}>
        {title} ({lines.length})
      </summary>
      <ul>
        {lines.map((line, index) => (
          <li key={index}>{line}</li>
        ))}
      </ul>
    </details>
  );
}

/** Bảng kết quả kiểm tra / nhập: số lượng tạo, cập nhật, lỗi và chi tiết từng sản phẩm. */
export function ProductExcelImportResult({ result }: { result: ImportResult }) {
  if (result.fatalErrors.length) {
    return (
      <div style={errorColor}>
        <strong>File chưa hợp lệ, chưa nhập gì:</strong>
        <ul>
          {result.fatalErrors.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </div>
    );
  }

  const actionLabels: Record<ImportItem['action'], string> = result.dryRun
    ? { created: 'Sẽ tạo mới', updated: 'Sẽ cập nhật', error: 'Lỗi' }
    : { created: 'Đã tạo mới', updated: 'Đã cập nhật', error: 'Lỗi' };
  const count = (type: ImportItem['type'], action: ImportItem['action']) =>
    result.items.filter((item) => item.type === type && item.action === action).length;
  // Lỗi lên đầu để thấy ngay; danh mục và hãng chỉ hiện chi tiết khi lỗi.
  const rows = result.items
    .filter((item) => item.type === 'product' || item.action === 'error')
    .sort((a, b) => Number(b.action === 'error') - Number(a.action === 'error'));

  return (
    <div style={{ display: 'grid', gap: '0.75rem' }}>
      <strong>{result.dryRun ? 'Kết quả kiểm tra (chưa ghi dữ liệu)' : 'Kết quả nhập'}</strong>
      {(['product', 'category', 'brand'] as const).map((type) => (
        <span key={type}>
          {TYPE_LABELS[type]}: {actionLabels.created.toLowerCase()} {count(type, 'created')},{' '}
          {actionLabels.updated.toLowerCase()} {count(type, 'updated')}, lỗi {count(type, 'error')}
        </span>
      ))}
      <span>
        Ảnh: {result.dryRun ? 'sẽ tải lên' : 'đã tải lên'} {result.media.uploaded}, dùng lại {result.media.reused}
      </span>
      <div style={{ maxHeight: '24rem', overflow: 'auto' }}>
        <table style={{ borderCollapse: 'collapse', width: '100%' }}>
          <thead>
            <tr>
              <th style={cell}>Tên</th>
              <th style={cell}>Kết quả</th>
              <th style={cell}>Ghi chú</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((item) => (
              <tr key={`${item.type}-${item.slug}`}>
                <td style={cell}>{item.name || item.slug}</td>
                <td style={{ ...cell, ...(item.action === 'error' ? errorColor : {}) }}>{actionLabels[item.action]}</td>
                <td style={cell}>
                  {item.error ?? (item.emptyFields?.length ? `Còn trống: ${item.emptyFields.join(', ')}` : '')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <List lines={result.warnings} title="Cảnh báo" />
      <List
        lines={result.notInFile.map((item) => `${item.name} (${item.slug})`)}
        title="Sản phẩm có trong CMS nhưng không có trong file"
      />
    </div>
  );
}
