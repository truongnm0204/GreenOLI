import * as XLSX from "xlsx";

import { slugify } from "../slugify.ts";
import type { ParsedPackagingOption, ParsedProduct, ParsedWorkbook } from "./types.ts";

type Row = Record<string, string>;

const IMAGE_COLUMN = "Tệp ảnh (file trong ZIP)";
const HERO_COLUMN = "Ảnh đại diện (file trong ZIP)";
const SLUG_COLUMN = "Slug (định danh URL)";
const BRAND_SPEC_LABEL = "Hãng sản xuất";
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const text = (value: unknown) => String(value ?? "").trim();

/** Trả undefined nếu không có sheet; bỏ qua các dòng trống hoàn toàn. */
function readSheet(workbook: XLSX.WorkBook, name: string): Row[] | undefined {
  const sheet = workbook.Sheets[name];
  if (!sheet) return undefined;
  return XLSX.utils
    .sheet_to_json<Record<string, unknown>>(sheet, { defval: "" })
    .map((row) => Object.fromEntries(Object.entries(row).map(([key, value]) => [key.trim(), text(value)])))
    .filter((row) => Object.values(row).some(Boolean));
}

/** Gom các dòng của sheet con theo slug sản phẩm, sắp theo cột "Thứ tự". */
function groupBySlug(rows: Row[] | undefined, sheetName: string, warnings: string[]) {
  if (!rows) return undefined;
  const grouped = new Map<string, Row[]>();
  for (const row of rows) {
    const slug = row["Slug sản phẩm"];
    if (!slug) {
      warnings.push(`Sheet ${sheetName}: bỏ qua dòng thiếu "Slug sản phẩm".`);
      continue;
    }
    grouped.set(slug, [...(grouped.get(slug) ?? []), row]);
  }
  for (const list of grouped.values()) {
    list.sort((a, b) => (Number(a["Thứ tự"]) || 0) - (Number(b["Thứ tự"]) || 0));
  }
  return grouped;
}

function parsePackaging(rows: Row[], errors: string[]): ParsedPackagingOption[] {
  const seen = new Set<string>();
  return rows.map((row) => {
    const quantity = row["Số lượng"] ? Number(row["Số lượng"]) : undefined;
    const unit = row["Đơn vị (ký hiệu)"] ?? "";
    if (!unit) errors.push("Quy cách đóng gói thiếu đơn vị");
    if (quantity !== undefined && !(quantity > 0)) errors.push(`Số lượng quy cách không hợp lệ: ${row["Số lượng"]}`);
    const key = `${quantity}-${unit}`;
    if (seen.has(key)) errors.push(`Quy cách bị trùng: ${row["Số lượng"]} ${unit}`);
    seen.add(key);
    return { quantity, unit, customLabel: row["Nhãn tùy chỉnh"] ?? "", image: row["Ảnh quy cách"] ?? "" };
  });
}

function findDuplicates(values: string[]) {
  return [...new Set(values.filter((value, index) => value && values.indexOf(value) !== index))];
}

/** Đọc file Excel thành dữ liệu có cấu trúc. Không truy cập DB, không đọc ảnh. */
export function parseWorkbook(buffer: Buffer): ParsedWorkbook {
  const fatalErrors: string[] = [];
  const warnings: string[] = [];
  const workbook = XLSX.read(buffer, { type: "buffer" });

  const productRows = readSheet(workbook, "Products");
  if (!productRows) fatalErrors.push('File Excel thiếu sheet "Products".');
  else if (!productRows.length) fatalErrors.push('Sheet "Products" không có dòng dữ liệu nào.');
  else {
    for (const column of [SLUG_COLUMN, "Tên sản phẩm", "Danh mục"]) {
      if (!(column in productRows[0])) fatalErrors.push(`Sheet "Products" thiếu cột "${column}".`);
    }
  }

  const categories = (readSheet(workbook, "Categories") ?? []).map((row) => ({
    slug: row[SLUG_COLUMN] || slugify(row["Tên danh mục"] ?? ""),
    name: row["Tên danh mục"] ?? "",
    shortName: row["Tên rút gọn"] ?? "",
    tagline: row["Khẩu hiệu"] ?? "",
    description: row["Mô tả ngắn"] ?? "",
    longDescription: row["Mô tả chi tiết"] ?? "",
    heroImage: row[HERO_COLUMN] ?? "",
    iconKey: row["Icon Lucide"] ?? "",
  }));

  const brands = (readSheet(workbook, "Brands") ?? [])
    .filter((row) => row["Tên hãng"])
    .map((row) => ({
      slug: row["Slug"] || slugify(row["Tên hãng"]),
      name: row["Tên hãng"],
      tagline: row["Khẩu hiệu (Tagline)"] ?? "",
      description: row["Mô tả"] ?? "",
    }));

  const specs = groupBySlug(readSheet(workbook, "Product_Specs"), "Product_Specs", warnings);
  const tags = groupBySlug(readSheet(workbook, "Product_Tags"), "Product_Tags", warnings);
  const certs = groupBySlug(readSheet(workbook, "Product_Certifications"), "Product_Certifications", warnings);
  const gallery = groupBySlug(readSheet(workbook, "Product_Gallery"), "Product_Gallery", warnings);
  const packaging = groupBySlug(readSheet(workbook, "Product_Packaging"), "Product_Packaging", warnings);

  const products = (productRows ?? []).map((row): ParsedProduct => {
    const errors: string[] = [];
    const name = row["Tên sản phẩm"] ?? "";
    const slug = row[SLUG_COLUMN] || slugify(name);
    if (!name) errors.push("Thiếu tên sản phẩm");
    if (!SLUG_PATTERN.test(slug)) errors.push(`Slug không hợp lệ (chỉ dùng a-z, 0-9, dấu gạch ngang): "${slug}"`);

    const values = (group: Map<string, Row[]> | undefined, column: string) =>
      group && (group.get(slug) ?? []).map((item) => item[column]).filter(Boolean);

    const specRows = specs?.get(slug) ?? [];
    const complete = specRows.filter((item) => item["Tên thông số"] && item["Giá trị"]);
    if (complete.length < specRows.length) {
      warnings.push(`${slug}: bỏ qua ${specRows.length - complete.length} dòng thông số chưa có tên hoặc giá trị.`);
    }

    const inlineGallery = (row["Bộ sưu tập ảnh (tuỳ chọn)"] ?? "").split("|").map(text).filter(Boolean);
    const packagingRows = packaging?.get(slug);
    return {
      slug,
      name,
      category: row["Danh mục"] ?? "",
      brand: row[BRAND_SPEC_LABEL] || complete.find((item) => item["Tên thông số"] === BRAND_SPEC_LABEL)?.["Giá trị"] || "",
      shortDescription: row["Mô tả ngắn"] ?? "",
      longDescription: row["Mô tả chi tiết"] ?? "",
      composition: row["Thành phần"] ?? "",
      usage: row["Cách dùng"] ?? "",
      warning: row["Cảnh báo"] ?? "",
      packaging: row["Quy cách đóng gói"] ?? "",
      heroImage: row[HERO_COLUMN] ?? "",
      gallery: gallery || inlineGallery.length ? [...inlineGallery, ...(values(gallery, IMAGE_COLUMN) ?? [])] : undefined,
      specs: specs && complete.map((item) => ({ label: item["Tên thông số"], value: item["Giá trị"] })),
      tags: values(tags, "Thẻ"),
      certifications: values(certs, "Chứng nhận"),
      packagingOptions: packagingRows && parsePackaging(packagingRows, errors),
      errors,
    };
  });

  for (const slug of findDuplicates(products.map((product) => product.slug))) {
    fatalErrors.push(`Sheet "Products" bị trùng slug: ${slug}`);
  }
  for (const slug of findDuplicates(categories.map((category) => category.slug))) {
    fatalErrors.push(`Sheet "Categories" bị trùng slug: ${slug}`);
  }

  const known = new Set(products.map((product) => product.slug));
  for (const [sheetName, group] of Object.entries({
    Product_Specs: specs,
    Product_Tags: tags,
    Product_Certifications: certs,
    Product_Gallery: gallery,
    Product_Packaging: packaging,
  })) {
    const unknown = [...(group?.keys() ?? [])].filter((slug) => !known.has(slug));
    if (unknown.length) warnings.push(`Sheet ${sheetName}: bỏ qua slug không có trong sheet Products: ${unknown.join(", ")}.`);
  }

  return { categories, brands, products, fatalErrors, warnings };
}
