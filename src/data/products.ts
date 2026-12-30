import type { Where } from "payload";
import type { Product, PackagingOption } from "@/types/product";
import { cachedQuery } from "@/lib/data-cache";
import { getPayloadClient } from "@/lib/payload-client";
import { toPublicDocument, withPublicDocuments } from "@/lib/public-document";
import { hasRichTextContent } from "@/lib/rich-text-content";
import { foldSearchText } from "@/lib/search-text";
import { mediaUrl, mediaItems, valueList, relSlug } from "@/lib/map-helpers";
import {
  SHOP_PAGE_SIZE,
  normalizeSearchTerm,
  payloadSortFromShopSort,
  type ShopSort,
} from "@/lib/shop-query";

/**
 * Data layer products: query Payload Local API, map về type `Product`.
 * - packagingOptions: relationship unit → unitId/unitName/unitSymbol
 * - description: Lexical JSON (bài giới thiệu)
 * - attachments: chỉ thông tin công khai, không có URL file gốc
 */

type PackagingUnitDoc = {
  id: string | number;
  name: string;
  symbol: string;
};

type RawPackagingOption = {
  id: string;
  quantity: number | null | undefined;
  unit: PackagingUnitDoc | number | null;
  customLabel?: string | null;
  variantImage?: unknown;
};

type RawAttachment = {
  id: string;
  type: "msds" | "catalogue" | "manual" | "technical" | "other";
  label: string;
  file: unknown;
};

type ProductDoc = {
  slug: string;
  name: string;
  isFeatured?: boolean | null;
  category: unknown;
  brand?: unknown;
  shortDescription?: string | null;
  longDescription?: string | null;
  heroImage: unknown;
  galleryImages?: unknown[];
  specs?: Array<{ label: string; value: string }>;
  composition?: string | null;
  usage?: string | null;
  warning?: string | null;
  packagingOptions?: RawPackagingOption[];
  packaging?: string | null;
  certifications?: Array<{ value: string }>;
  tags?: Array<{ value: string }>;
  description?: unknown;
  attachments?: RawAttachment[];
};

/** Resolve PackagingUnit từ relationship (depth=1 trả object, depth=0 trả id) */
const resolveUnit = (
  unit: PackagingUnitDoc | number | null,
): { id: string; name: string; symbol: string } => {
  if (!unit || typeof unit === "number") {
    return { id: String(unit ?? ""), name: "", symbol: "" };
  }
  return {
    id: String(unit.id),
    name: unit.name ?? "",
    symbol: unit.symbol ?? "",
  };
};

const mapPackagingOption = (opt: RawPackagingOption): PackagingOption => {
  const unit = resolveUnit(opt.unit);
  // Số lượng có thể để trống → nhãn chỉ là đơn vị ("cái", "hộp")
  const label =
    opt.customLabel?.trim() ||
    (opt.quantity != null
      ? `${opt.quantity} ${unit.symbol}`.trim()
      : unit.symbol);
  return {
    id: opt.id,
    quantity: opt.quantity ?? 0,
    unitId: unit.id,
    unitName: unit.name,
    unitSymbol: unit.symbol,
    label,
    variantImage: opt.variantImage ? mediaUrl(opt.variantImage) : undefined,
  };
};

/** Trường chưa có dữ liệu (null, chỉ có khoảng trắng) luôn thành "" để giao diện ẩn đúng. */
const textOf = (value: string | null | undefined) => value?.trim() ?? "";

const toProduct = (doc: ProductDoc): Product => ({
  slug: doc.slug,
  name: doc.name,
  isFeatured: Boolean(doc.isFeatured),
  category: relSlug(doc.category as { slug?: string }),
  brand: doc.brand ? relSlug(doc.brand as { slug?: string }) : undefined,
  shortDescription: textOf(doc.shortDescription),
  longDescription: textOf(doc.longDescription),
  heroImage: mediaUrl(doc.heroImage),
  galleryImages: mediaItems(doc.galleryImages),
  specs: (doc.specs ?? [])
    .map((s) => ({ label: textOf(s.label), value: textOf(s.value) }))
    .filter((s) => s.label && s.value),
  composition: textOf(doc.composition),
  usage: textOf(doc.usage),
  warning: textOf(doc.warning),
  packagingOptions: (doc.packagingOptions ?? []).map(mapPackagingOption),
  packaging: textOf(doc.packaging),
  certifications: valueList(doc.certifications),
  tags: valueList(doc.tags),
  description: hasRichTextContent(doc.description)
    ? (doc.description as import("@payloadcms/richtext-lexical/lexical").SerializedEditorState)
    : null,
  attachments: (doc.attachments ?? []).map((a) => ({
    id: a.id,
    type: a.type,
    label: a.label,
    document: toPublicDocument(a.file),
  })),
});

/**
 * Query cho danh sách/card: chỉ populate 1 cấp và bỏ bài giới thiệu + tài liệu
 * (nặng, chỉ trang chi tiết dùng).
 */
const LIST_QUERY = {
  collection: "products",
  depth: 1,
  select: { description: false, attachments: false },
} as const;

export const getAllProducts = cachedQuery("getAllProducts", ["products"], async (): Promise<Product[]> => {
  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    ...LIST_QUERY,
    limit: 200,
    sort: "createdAt",
  });
  return (docs as ProductDoc[]).map(toProduct);
});

/**
 * Lấy danh sách sản phẩm nổi bật:
 * Ưu tiên các sản phẩm có `isFeatured: true`.
 * Nếu chưa đủ `limit`, tự động bù thêm sản phẩm mới nhất để luôn hiển thị đủ.
 */
export const getFeaturedProducts = cachedQuery("getFeaturedProducts", ["products"], async (
  limit: number,
): Promise<Product[]> => {
  const payload = await getPayloadClient();

  const { docs: featured } = await payload.find({
    ...LIST_QUERY,
    where: { isFeatured: { equals: true } },
    limit,
    sort: "-createdAt",
  });
  const products = (featured as ProductDoc[]).map(toProduct);
  if (products.length >= limit) return products;

  const { docs: recent } = await payload.find({
    ...LIST_QUERY,
    where: { slug: { not_in: products.map((p) => p.slug) } },
    limit: limit - products.length,
    sort: "-createdAt",
  });
  return [...products, ...(recent as ProductDoc[]).map(toProduct)];
});

export const getProductBySlug = cachedQuery("getProductBySlug", ["products"], async (
  slug: string,
): Promise<Product | undefined> => {
  const payload = await getPayloadClient();
  const { docs } = await payload.find({
    collection: "products",
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 2,
  });
  const doc = docs[0] as ProductDoc | undefined;
  if (!doc) return undefined;
  const product = toProduct(doc);
  if (product.description) {
    const { hydrateDescriptionUploads } = await import(
      "@/lib/hydrate-description-uploads"
    );
    product.description = withPublicDocuments(await hydrateDescriptionUploads(product.description));
  }
  return product;
});

export type RelatedProductsResult = {
  products: Product[];
  /** true chỉ khi có ≥1 SP thực sự cùng brand (không tính fill category) */
  hasSameBrand: boolean;
};

/**
 * SP liên quan / hay đi kèm:
 * 1) cùng brand (nếu có)
 * 2) bù bằng cùng category
 * 3) loại chính nó, dedupe, giới hạn limit
 */
export const getRelatedProducts = cachedQuery("getRelatedProducts", ["products"], async (
  slug: string,
  limit: number,
): Promise<RelatedProductsResult> => {
  const current = await getProductBySlug(slug);
  if (!current) return { products: [], hasSameBrand: false };

  const payload = await getPayloadClient();
  const findOthers = async (where: Where, excludeSlugs: string[], max: number) => {
    const { docs } = await payload.find({
      ...LIST_QUERY,
      where: { and: [where, { slug: { not_in: excludeSlugs } }] },
      limit: max,
      sort: "createdAt",
    });
    return (docs as ProductDoc[]).map(toProduct);
  };

  const sameBrand = current.brand
    ? await findOthers({ "brand.slug": { equals: current.brand } }, [slug], limit)
    : [];
  const missing = limit - sameBrand.length;
  const sameCategory =
    missing > 0 && current.category
      ? await findOthers(
          { "category.slug": { equals: current.category } },
          [slug, ...sameBrand.map((p) => p.slug)],
          missing,
        )
      : [];

  return {
    products: [...sameBrand, ...sameCategory],
    hasSameBrand: sameBrand.length > 0,
  };
});

export type FindProductsInput = {
  q?: string;
  categorySlug?: string;
  brandSlug?: string;
  page?: number;
  pageSize?: number;
  sort?: ShopSort;
};

export type FindProductsResult = {
  products: Product[];
  page: number;
  pageSize: number;
  totalDocs: number;
  totalPages: number;
};

/** Mỗi từ là một điều kiện ILIKE: chặn chuỗi tìm quá dài làm nặng truy vấn. */
const MAX_SEARCH_WORDS = 10;

function buildFindWhere({ searchTerm, categorySlug, brandSlug }: CatalogQuery): Where | undefined {
  const and: Where[] = [];

  if (categorySlug) and.push({ "category.slug": { equals: categorySlug } });
  if (brandSlug) and.push({ "brand.slug": { equals: brandSlug } });
  // Tên + mô tả ngắn + thẻ, không dấu: "chuot" cũng ra "Diệt Chuột".
  // Phải có đủ mọi từ nhưng không cần liền nhau: "icon syngenta" khớp tên + thẻ hãng.
  for (const word of foldSearchText(searchTerm).split(/\s+/).filter(Boolean).slice(0, MAX_SEARCH_WORDS)) {
    // % và _ là ký tự đại diện của ILIKE: tìm đúng như người dùng gõ.
    and.push({ searchText: { contains: word.replace(/[\\%_]/g, "\\$&") } });
  }

  return and.length ? { and } : undefined;
}

/** Tham số đã chuẩn hoá, cũng là khóa cache. */
type CatalogQuery = {
  searchTerm: string;
  categorySlug?: string;
  brandSlug?: string;
  page: number;
  pageSize: number;
  sort: ShopSort;
};

/**
 * Cache cả từ khóa bất kỳ: cache nằm trong RAM có giới hạn (cache-handler.cjs). Tag "products" còn
 * gắn vào trang ISR chứa kết quả, thiếu nó thì sửa sản phẩm xong trang tìm kiếm vẫn cũ.
 */
const queryCatalog = cachedQuery("queryCatalog", ["products"], async (query: CatalogQuery): Promise<FindProductsResult> => {
  const payload = await getPayloadClient();
  const result = await payload.find({
    ...LIST_QUERY,
    where: buildFindWhere(query),
    limit: query.pageSize,
    page: query.page,
    sort: payloadSortFromShopSort(query.sort),
  });

  return {
    products: (result.docs as ProductDoc[]).map(toProduct),
    page: result.page ?? query.page,
    pageSize: query.pageSize,
    totalDocs: result.totalDocs ?? 0,
    totalPages: result.totalPages ?? 0,
  };
});

/**
 * Server-side catalog query: search + category + brand + sort + pagination.
 * Does not load the full catalog client-side.
 */
export const findProducts = async (
  input: FindProductsInput = {},
): Promise<FindProductsResult> => {
  const query: CatalogQuery = {
    searchTerm: normalizeSearchTerm(input.q),
    categorySlug: input.categorySlug?.trim() || undefined,
    brandSlug: input.brandSlug?.trim() || undefined,
    page: input.page && input.page > 0 ? Math.floor(input.page) : 1,
    pageSize:
      input.pageSize && input.pageSize > 0
        ? Math.floor(input.pageSize)
        : SHOP_PAGE_SIZE,
    sort: input.sort ?? "newest",
  };

  return queryCatalog(query);
};
