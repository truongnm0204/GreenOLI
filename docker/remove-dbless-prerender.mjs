/**
 * Chạy trong Dockerfile, sau `next build` không có DB (BUILD_WITHOUT_DB=1).
 * Các trang có dữ liệu CMS vừa được prerender với nội dung rỗng: xóa đi để Next
 * render lại bằng DB thật ở request đầu tiên rồi cache (ISR).
 */
import fs from "node:fs";
import path from "node:path";

const APP_DIR = ".next/server/app";
const { routes } = JSON.parse(fs.readFileSync(".next/prerender-manifest.json", "utf8"));

const removed = Object.entries(routes)
  .filter(([, route]) => route.initialRevalidateSeconds !== false)
  .filter(([url]) => {
    const base = path.join(APP_DIR, url === "/" ? "index" : url);
    const files = [".html", ".rsc", ".meta", ".body"].map((ext) => base + ext).filter(fs.existsSync);
    files.forEach((file) => fs.rmSync(file));
    return files.length > 0;
  })
  .map(([url]) => url);

console.log("Removed empty prerendered pages:", removed.join(", "));

// Bảo vệ khi nâng cấp Next: nếu cấu trúc output đổi, dừng build thay vì phát hành trang rỗng.
for (const required of ["/", "/lien-he", "/sitemap.xml"]) {
  if (!removed.includes(required)) {
    console.error(`Expected a prerendered ${required} to remove - check Next build output layout.`);
    process.exit(1);
  }
}

// Data cache của lần build này cũng rỗng.
fs.rmSync(".next/cache", { recursive: true, force: true });
