/**
 * Chạy trong Dockerfile sau `next build`: gom JS/CSS/font và file public/ vào static-export/
 * kèm bản nén sẵn .br/.gz. Entrypoint chép sang volume để Caddy phục vụ thẳng, không qua Node.
 */
import fs from "node:fs";
import path from "node:path";
import { promisify } from "node:util";
import { brotliCompress, gzip } from "node:zlib";

const OUT = "static-export";
const COMPRESSIBLE = /\.(?:js|css|svg|json|txt|xml|bin)$/;
const MIN_BYTES = 1024;

fs.cpSync(".next/static", path.join(OUT, "_next/static"), { recursive: true });
for (const entry of fs.readdirSync("public")) {
  // File upload nằm ở volume riêng.
  if (entry === "media" || entry === "documents") continue;
  fs.cpSync(path.join("public", entry), path.join(OUT, entry), { recursive: true });
}

const files = fs
  .readdirSync(OUT, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && COMPRESSIBLE.test(entry.name))
  .map((entry) => path.join(entry.parentPath, entry.name));

await Promise.all(
  files.map(async (file) => {
    const raw = await fs.promises.readFile(file);
    if (raw.length < MIN_BYTES) return;
    const variants = { br: await promisify(brotliCompress)(raw), gz: await promisify(gzip)(raw, { level: 9 }) };
    for (const [ext, data] of Object.entries(variants)) {
      if (data.length < raw.length) await fs.promises.writeFile(`${file}.${ext}`, data);
    }
  }),
);
console.log(`Exported static files, precompressed ${files.length}`);
