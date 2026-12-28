/**
 * Làm nóng cache sau khi container khởi động (docker-entrypoint.sh chạy nền):
 * mở lần lượt từng trang trong sitemap và tạo sẵn ảnh AVIF. Mã hoá AVIF tốn CPU,
 * làm trước để khách đầu tiên sau deploy không phải chờ. Lỗi ở đây không ảnh hưởng app.
 */
const BASE = `http://127.0.0.1:${process.env.PORT || 3000}`;
/** Đủ cho điện thoại 2-3x và card trên desktop; cỡ lớn hơn tạo khi có người cần. */
const MAX_IMAGE_WIDTH = 1200;

async function get(path, accept) {
  const res = await fetch(BASE + path, { headers: { accept }, signal: AbortSignal.timeout(60_000) });
  if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`);
  return res;
}

async function waitForServer() {
  for (let i = 0; i < 60; i++) {
    try {
      await get("/robots.txt", "*/*");
      return;
    } catch {
      // chưa sẵn sàng
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  throw new Error("server not ready after 60s");
}

async function warm() {
  await waitForServer();
  const sitemap = await (await get("/sitemap.xml", "*/*")).text();
  const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  const images = new Set();
  let failed = 0;

  for (const page of pages) {
    try {
      const html = await (await get(page, "text/html")).text();
      for (const [url] of html.matchAll(/\/_next\/image\?url=[^"\s]+/g)) {
        const path = url.replaceAll("&amp;", "&");
        if (Number(/[&]w=(\d+)/.exec(path)?.[1]) <= MAX_IMAGE_WIDTH) images.add(path);
      }
    } catch {
      failed++;
    }
  }
  for (const image of images) {
    try {
      await (await get(image, "image/avif,image/webp")).arrayBuffer();
    } catch {
      failed++;
    }
  }
  console.log(`[warm-cache] ${pages.length} pages, ${images.size} images, ${failed} failed`);
}

warm().catch((err) => console.warn("[warm-cache] skipped:", err.message));
