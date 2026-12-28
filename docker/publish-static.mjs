/**
 * Entrypoint chạy khi container khởi động: chép static-export/ sang volume mà Caddy đang đọc.
 * Ghi file tạm rồi đổi tên để Caddy không bao giờ trả file chép dở (JS/CSS được trình duyệt giữ 1 năm).
 */
import fs from "node:fs";
import path from "node:path";

const [source, target] = process.argv.slice(2);
/** JS/CSS của bản cũ còn giữ sau khi có bản mới, cho các tab đang mở. */
const KEEP_RETIRED_MS = 30 * 24 * 60 * 60 * 1000;
const MANIFEST = path.join(target, ".published.json");

const listFiles = (dir) =>
  fs
    .readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => path.relative(dir, path.join(entry.parentPath, entry.name)));

const current = listFiles(source);
const previous = new Set(fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, "utf8")) : []);

for (const file of current) {
  const destination = path.join(target, file);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.copyFileSync(path.join(source, file), `${destination}.tmp`);
  fs.renameSync(`${destination}.tmp`, destination);
}

const keep = new Set([...current, path.basename(MANIFEST)]);
const now = new Date();
for (const file of listFiles(target)) {
  if (keep.has(file)) continue;
  const fullPath = path.join(target, file);
  if (!file.startsWith("_next")) fs.rmSync(fullPath);
  // Vừa bị thay bởi bản này: bắt đầu tính 30 ngày từ bây giờ.
  else if (previous.has(file)) fs.utimesSync(fullPath, now, now);
  else if (now - fs.statSync(fullPath).mtime > KEEP_RETIRED_MS) fs.rmSync(fullPath);
}

fs.writeFileSync(MANIFEST, JSON.stringify(current));
console.log(`[publish-static] ${current.length} files`);
