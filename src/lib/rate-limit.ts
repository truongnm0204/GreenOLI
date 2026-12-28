/**
 * Rate-limit in-memory theo khóa (cửa sổ cố định). Chống spam contact form.
 * App chạy một process nên chưa cần Redis; bộ đếm reset khi restart.
 */

type Hit = { count: number; resetAt: number };

const store = new Map<string, Hit>();

/** Trần số khóa giữ trong RAM, tránh bị làm đầy bằng nhiều IP/email khác nhau. */
const MAX_KEYS = 5_000;

function makeRoom(now: number) {
  if (store.size < MAX_KEYS) return;
  for (const [key, hit] of store) {
    if (now > hit.resetAt) store.delete(key);
  }
  // Vẫn đầy: bỏ khóa cũ nhất (Map giữ thứ tự thêm vào).
  while (store.size >= MAX_KEYS) {
    const oldest = store.keys().next().value;
    if (oldest === undefined) break;
    store.delete(oldest);
  }
}

/** Trả true nếu còn trong hạn mức, false nếu vượt. */
export function checkRateLimit(key: string, maxHits: number, windowMs: number): boolean {
  const now = Date.now();
  const hit = store.get(key);

  if (!hit || now > hit.resetAt) {
    store.delete(key);
    makeRoom(now);
    store.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (hit.count >= maxHits) return false;

  hit.count += 1;
  return true;
}

/**
 * IP khách từ header proxy. Lấy phần tử CUỐI của X-Forwarded-For vì đó là phần
 * do proxy của mình (Caddy / Cloudflare) ghi; các phần tử trước client tự đặt được.
 */
export function clientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for")?.split(",") ?? [];
  return forwarded.at(-1)?.trim() || headers.get("x-real-ip") || "unknown";
}
