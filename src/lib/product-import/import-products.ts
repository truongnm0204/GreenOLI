import type { Payload } from "payload";

import type { Category, Product } from "../../payload-types.ts";
import { slugify } from "../slugify.ts";
import type { ImageSource } from "./image-source.ts";
import { createMediaImporter, type MediaImporter } from "./media-importer.ts";
import { parseWorkbook } from "./parse-workbook.ts";
import type { ImportItem, ImportResult, ParsedProduct, ParsedWorkbook } from "./types.ts";

type ImportOptions = {
  payload: Payload;
  excel: Buffer;
  images: ImageSource;
  /** true = chỉ kiểm tra, không ghi DB và không tải ảnh. */
  dryRun: boolean;
  onProgress?: (message: string) => void;
};

type Context = {
  payload: Payload;
  dryRun: boolean;
  media: MediaImporter;
  items: ImportItem[];
  warnings: string[];
};

const CONTENT_FIELDS = {
  shortDescription: "Mô tả ngắn",
  longDescription: "Mô tả chi tiết",
  composition: "Thành phần",
  usage: "Cách dùng",
  warning: "Cảnh báo",
  packaging: "Quy cách đóng gói",
} as const;

const key = (value: string) => value.trim().normalize("NFC").toLowerCase();
const message = (error: unknown) => (error instanceof Error ? error.message : String(error));
const relationId = (value: number | { id: number } | null | undefined) =>
  typeof value === "object" ? value?.id : value;

/** Ô trống trong Excel không xoá dữ liệu đang có trong CMS. */
const filled = <T extends Record<string, unknown>>(data: T) =>
  Object.fromEntries(Object.entries(data).filter(([, value]) => value !== "" && value !== undefined)) as Partial<T>;

/** Trả về map slug/tên → id (0 = sẽ được tạo, chỉ khi chạy thử). */
async function importCategories(context: Context, categories: ParsedWorkbook["categories"]) {
  const { payload, dryRun, media, items } = context;
  const { docs } = await payload.find({ collection: "categories", depth: 0, pagination: false });
  const ids = new Map<string, number>();
  for (const doc of docs) {
    ids.set(key(doc.name), doc.id);
    ids.set(key(doc.slug), doc.id);
  }
  for (const category of categories) {
    const existing = docs.find((doc) => doc.slug === category.slug);
    const item = { type: "category", slug: category.slug, name: category.name } as const;
    try {
      const heroImage = await media.resolve(category.heroImage, category.name);
      if (!existing) {
        const missing = (["name", "tagline", "description", "longDescription", "iconKey"] as const).filter((name) => !category[name]);
        if (missing.length) throw new Error(`Danh mục mới thiếu: ${missing.join(", ")}`);
        if (heroImage === undefined) throw new Error("Danh mục mới chưa có ảnh đại diện");
      }
      let id = existing?.id ?? 0;
      if (!dryRun) {
        const data = filled({ ...category, heroImage });
        const saved = existing
          ? await payload.update({ collection: "categories", id: existing.id, data })
          : await payload.create({ collection: "categories", data: data as Omit<Category, "id" | "createdAt" | "updatedAt"> });
        id = saved.id;
      }
      ids.set(key(category.name), id);
      ids.set(key(category.slug), id);
      items.push({ ...item, action: existing ? "updated" : "created" });
    } catch (error) {
      items.push({ ...item, action: "error", error: message(error) });
    }
  }
  return ids;
}

/** Hãng lấy từ sheet Brands và từ cột/thông số "Hãng sản xuất" của sản phẩm. */
async function importBrands(context: Context, workbook: ParsedWorkbook) {
  const { payload, dryRun, items } = context;
  const { docs } = await payload.find({ collection: "brands", depth: 0, pagination: false });
  const ids = new Map<string, number>();
  for (const doc of docs) {
    ids.set(key(doc.name), doc.id);
    ids.set(key(doc.slug), doc.id);
  }
  const brands = [...workbook.brands];
  for (const { brand } of workbook.products) {
    const exists = !brand || ids.has(key(brand)) || brands.some((item) => key(item.name) === key(brand) || item.slug === slugify(brand));
    if (!exists) brands.push({ slug: slugify(brand), name: brand, tagline: "", description: "" });
  }
  for (const brand of brands) {
    const existing = docs.find((doc) => doc.slug === brand.slug);
    const item = { type: "brand", slug: brand.slug, name: brand.name } as const;
    try {
      let id = existing?.id ?? 0;
      if (!dryRun) {
        const data = { ...filled(brand), slug: brand.slug, name: brand.name };
        const saved = existing
          ? await payload.update({ collection: "brands", id: existing.id, data })
          : await payload.create({ collection: "brands", data });
        id = saved.id;
      }
      ids.set(key(brand.name), id);
      ids.set(key(brand.slug), id);
      items.push({ ...item, action: existing ? "updated" : "created" });
    } catch (error) {
      items.push({ ...item, action: "error", error: message(error) });
    }
  }
  return ids;
}

async function resolveGallery(context: Context, product: ParsedProduct) {
  if (!product.gallery?.length) return undefined;
  const ids: number[] = [];
  for (const fileName of product.gallery) {
    const id = await context.media.resolve(fileName, product.name);
    if (id === undefined) context.warnings.push(`${product.slug}: không tìm thấy ảnh "${fileName}".`);
    else if (!ids.includes(id)) ids.push(id);
  }
  return ids.length ? ids : undefined;
}

async function resolvePackaging(context: Context, product: ParsedProduct, units: Map<string, number>) {
  if (!product.packagingOptions) return undefined;
  const options: NonNullable<Product["packagingOptions"]> = [];
  for (const option of product.packagingOptions) {
    const unit = units.get(option.unit);
    if (!unit) throw new Error(`Đơn vị đóng gói chưa có trong CMS: "${option.unit}"`);
    const image = await context.media.resolve(option.image, product.name);
    if (option.image && image === undefined) {
      context.warnings.push(`${product.slug}: không tìm thấy ảnh quy cách "${option.image}".`);
    }
    options.push({ quantity: option.quantity, unit, customLabel: option.customLabel, variantImage: image || undefined });
  }
  return options;
}

/**
 * Nhập danh mục, hãng và sản phẩm từ Excel; tạo mới hoặc cập nhật theo slug.
 * Lỗi của một sản phẩm không chặn các sản phẩm khác. Không xoá gì trong CMS.
 */
export async function importProductsFromExcel(options: ImportOptions): Promise<ImportResult> {
  const { payload, dryRun, onProgress } = options;
  const workbook = parseWorkbook(options.excel);
  const media = createMediaImporter(payload, options.images, dryRun);
  const items: ImportItem[] = [];
  const warnings = [...workbook.warnings];
  const result: ImportResult = { dryRun, items, media: media.stats, warnings, fatalErrors: workbook.fatalErrors, notInFile: [] };
  if (workbook.fatalErrors.length) return result;

  const context: Context = { payload, dryRun, media, items, warnings };
  onProgress?.("Đang xử lý danh mục và hãng…");
  const categoryIds = await importCategories(context, workbook.categories);
  const brandIds = await importBrands(context, workbook);
  const { docs: units } = await payload.find({ collection: "packaging-units", depth: 0, pagination: false });
  const unitIds = new Map(units.map((unit) => [unit.symbol, unit.id]));
  const { docs: products } = await payload.find({ collection: "products", depth: 0, pagination: false });

  for (const [index, product] of workbook.products.entries()) {
    onProgress?.(`Sản phẩm ${index + 1}/${workbook.products.length}: ${product.name || product.slug}`);
    const existing = products.find((doc) => doc.slug === product.slug);
    const emptyFields = Object.entries(CONTENT_FIELDS)
      .filter(([name]) => !product[name as keyof typeof CONTENT_FIELDS])
      .map(([, label]) => label);
    const item = { type: "product", slug: product.slug, name: product.name, emptyFields } as const;
    try {
      if (product.errors.length) throw new Error(product.errors.join("; "));
      const category = categoryIds.get(key(product.category));
      if (category === undefined) throw new Error(product.category ? `Không có danh mục "${product.category}"` : "Thiếu danh mục");

      const uploadedHero = await media.resolve(product.heroImage, product.name);
      const heroImage = uploadedHero ?? relationId(existing?.heroImage);
      if (heroImage === undefined) {
        throw new Error(product.heroImage ? `Không tìm thấy ảnh đại diện "${product.heroImage}"` : "Chưa có ảnh đại diện");
      }
      if (product.heroImage && uploadedHero === undefined) {
        warnings.push(`${product.slug}: không tìm thấy ảnh đại diện "${product.heroImage}", giữ ảnh đang có.`);
      }
      const galleryImages = await resolveGallery(context, product);
      const packagingOptions = await resolvePackaging(context, product, unitIds);

      if (!dryRun) {
        const data = {
          ...filled({
            shortDescription: product.shortDescription,
            longDescription: product.longDescription,
            composition: product.composition,
            usage: product.usage,
            warning: product.warning,
            packaging: product.packaging,
            brand: brandIds.get(key(product.brand)) ?? brandIds.get(slugify(product.brand)),
            specs: product.specs,
            tags: product.tags?.map((value) => ({ value })),
            certifications: product.certifications?.map((value) => ({ value })),
            galleryImages,
            packagingOptions,
          }),
          slug: product.slug,
          name: product.name,
          category,
          heroImage,
        };
        if (existing) await payload.update({ collection: "products", id: existing.id, data });
        else await payload.create({ collection: "products", data });
      }
      items.push({ ...item, action: existing ? "updated" : "created" });
    } catch (error) {
      items.push({ ...item, action: "error", error: message(error) });
    }
  }

  warnings.push(...media.warnings);
  const inFile = new Set(workbook.products.map((product) => product.slug));
  result.notInFile = products.filter((doc) => !inFile.has(doc.slug)).map(({ slug, name }) => ({ slug, name }));
  return result;
}
