import type { Where } from "payload";
import type { Product, PackagingOption } from "@/types/product";
import { cachedQuery } from "@/lib/data-cache";
import { getPayloadClient } from "@/lib/payload-client";
import { mediaUrl, mediaItems, valueList, relSlug } from "@/lib/map-helpers";
import { getAllBrands } from "@/data/brands";
import { getAllCategories } from "@/data/categories";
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
 * - Không còn attachments/documents download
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
  shortDescription: string;
  longDescription: string;
  heroImage: unknown;
  galleryImages?: unknown[];
  specs?: Array<{ label: string; value: string }>;
  composition: string;
  usage: string;
  warning: string;
  packagingOptions?: RawPackagingOption[];
  packaging?: string;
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

const toProduct = (doc: ProductDoc): Product => ({
  slug: doc.slug,
  name: doc.name,
  isFeatured: Boolean(doc.isFeatured),
  category: relSlug(doc.category as { slug?: string }),
  brand: doc.brand ? relSlug(doc.brand as { slug?: string }) : undefined,
  shortDescription: doc.shortDescription,
  longDescription: doc.longDescription,
  heroImage: mediaUrl(doc.heroImage),
  galleryImages: mediaItems(doc.galleryImages),
  specs: (doc.specs ?? []).map((s) => ({ label: s.label, value: s.value })),
  composition: doc.composition,
  usage: doc.usage,
  warning: doc.warning,
  packagingOptions: (doc.packagingOptions ?? []).map(mapPackagingOption),
  packaging: doc.packaging ?? "",
  certifications: valueList(doc.certifications),
  tags: valueList(doc.tags),
  description:
    (doc.description as import("@payloadcms/richtext-lexical/lexical").SerializedEditorState) ??
    null,
  attachments: (doc.attachments ?? []).map((a) => ({
    id: a.id,
    type: a.type,
    label: a.label,
    fileUrl: mediaUrl(a.file),
    mimeType:
      typeof a.file === "object" && a.file !== null
        ? (a.file as { mimeType?: string }).mimeType
        : undefined,
    fileSize:
      typeof a.file === "object" && a.file !== null
        ? (a.file as { filesize?: number }).filesize
        : undefined,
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
    product.description = await hydrateDescriptionUploads(product.description);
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

function buildTextSearchClause(term: string): Where {
  return {
    or: [
      { name: { contains: term } },
      { shortDescription: { contains: term } },
      { "tags.value": { contains: term } },
    ],
  };
}

function buildTextSearchClauseWithoutTags(term: string): Where {
  return {
    or: [
      { name: { contains: term } },
      { shortDescription: { contains: term } },
    ],
  };
}

function buildFindWhere(
  input: {
    searchTerm: string;
    categorySlug?: string;
    brandSlug?: string;
  },
  includeTags: boolean,
): Where | undefined {
  const and: Where[] = [];

  if (input.categorySlug) {
    and.push({ "category.slug": { equals: input.categorySlug } });
  }
  if (input.brandSlug) {
    and.push({ "brand.slug": { equals: input.brandSlug } });
  }
  if (input.searchTerm) {
    and.push(
      includeTags
        ? buildTextSearchClause(input.searchTerm)
        : buildTextSearchClauseWithoutTags(input.searchTerm),
    );
  }

  if (and.length === 0) return undefined;
  if (and.length === 1) return and[0];
  return { and };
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

const queryCatalog = async ({
  searchTerm,
  categorySlug,
  brandSlug,
  page,
  pageSize,
  sort,
}: CatalogQuery): Promise<FindProductsResult> => {
  const payload = await getPayloadClient();

  const runFind = async (includeTags: boolean) =>
    payload.find({
      ...LIST_QUERY,
      where: buildFindWhere({ searchTerm, categorySlug, brandSlug }, includeTags),
      limit: pageSize,
      page,
      sort: payloadSortFromShopSort(sort),
    });

  let result;
  try {
    result = await runFind(true);
  } catch (err) {
    // Nested array path may be unsupported by the adapter — degrade gracefully.
    console.warn(
      "[findProducts] tags search path failed; falling back to name + shortDescription",
      err,
    );
    result = await runFind(false);
  }

  return {
    products: (result.docs as ProductDoc[]).map(toProduct),
    page: result.page ?? page,
    pageSize,
    totalDocs: result.totalDocs ?? 0,
    totalPages: result.totalPages ?? 0,
  };
};

const queryCatalogCached = cachedQuery("queryCatalog", ["products"], queryCatalog);

const MAX_CACHED_PAGE = 50;

/** Chỉ cache tổ hợp có thật; từ khóa và slug/trang tùy ý trên URL sẽ làm đầy đĩa. */
const isCacheable = async (query: CatalogQuery): Promise<boolean> => {
  if (query.searchTerm || query.page > MAX_CACHED_PAGE) return false;
  const [categories, brands] = await Promise.all([getAllCategories(), getAllBrands()]);
  return (
    (!query.categorySlug || categories.some((c) => c.slug === query.categorySlug)) &&
    (!query.brandSlug || brands.some((b) => b.slug === query.brandSlug))
  );
};

/**
 * Server-side catalog query: search + category + brand + sort + pagination.
 * Does not load the full catalog client-side.
 * Tags path (`tags.value`) is attempted first; on query failure falls back to
 * name + shortDescription only so listing never hard-fails.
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

  return (await isCacheable(query)) ? queryCatalogCached(query) : queryCatalog(query);
};
