/**
 * Nhập danh mục, hãng, sản phẩm từ Excel (cùng logic với nút "Nhập từ Excel" trong admin).
 *
 *   npx payload run scripts/import-products-and-categories-from-excel.ts -- --excel <file.xlsx> --images <thư mục hoặc .zip> [--apply]
 *
 * Dấu `--` đứng riêng là bắt buộc. Không có --apply thì chỉ kiểm tra, không ghi DB.
 */
import fs from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";

import config from "@payload-config";
import { getPayload } from "payload";

import { directoryImageSource, emptyImageSource, zipImageSource } from "../src/lib/product-import/image-source.ts";
import { importProductsFromExcel } from "../src/lib/product-import/import-products.ts";

const LABELS = { created: "Tạo mới", updated: "Cập nhật", error: "Lỗi" } as const;

function openImages(value?: string) {
  if (!value) return emptyImageSource();
  const target = path.resolve(value);
  return target.toLowerCase().endsWith(".zip") ? zipImageSource(fs.readFileSync(target)) : directoryImageSource(target);
}

async function main() {
  const { values } = parseArgs({
    args: process.argv.slice(process.argv.findIndex((arg) => arg.startsWith("--"))),
    options: { excel: { type: "string" }, images: { type: "string" }, apply: { type: "boolean", default: false } },
    allowPositionals: true,
  });
  const excel = fs.readFileSync(path.resolve(values.excel ?? "du-lieu-nhap-cms-oli-day-du.xlsx"));
  const images = openImages(values.images);
  const payload = await getPayload({ config });
  const result = await importProductsFromExcel({ payload, excel, images, dryRun: !values.apply, onProgress: console.log });

  console.log(`\nChế độ: ${result.dryRun ? "KIỂM TRA (không ghi DB)" : "GHI DB"}`);
  for (const type of ["category", "brand", "product"] as const) {
    const items = result.items.filter((item) => item.type === type);
    const counts = Object.entries(LABELS).map(([action, label]) => `${label} ${items.filter((item) => item.action === action).length}`);
    console.log(`${type}: ${counts.join(", ")}`);
  }
  console.log(`Ảnh: tải lên ${result.media.uploaded}, dùng lại ${result.media.reused}`);
  for (const warning of result.warnings) console.warn(`Cảnh báo: ${warning}`);
  for (const item of result.notInFile) console.warn(`Có trong CMS, không có trong Excel: ${item.slug}`);

  const errors = [...result.fatalErrors, ...result.items.flatMap((item) => (item.error ? [`${item.slug}: ${item.error}`] : []))];
  for (const error of errors) console.error(`Lỗi: ${error}`);
  return errors.length ? 1 : 0;
}

try {
  process.exit(await main());
} catch (error) {
  console.error(error);
  process.exit(1);
}
