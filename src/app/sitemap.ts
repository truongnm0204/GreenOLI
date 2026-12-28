import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/data/site-config";
import { getAllCategories } from "@/data/categories";
import { getAllBrands } from "@/data/brands";
import { getAllProducts } from "@/data/products";
import { getAllArticles } from "@/data/articles";

// Next 15 không xóa cache route handler theo tag, nên nội dung mới vào sitemap sau tối đa 5 phút.
export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = SITE_CONFIG.url;
  const now = new Date();

  const STATIC: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/gioi-thieu`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/cua-hang`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/tin-tuc`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: `${base}/lien-he`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
  ];

  const [allCategories, allBrands, allProducts, allArticles] = await Promise.all([
    getAllCategories(),
    getAllBrands(),
    getAllProducts(),
    getAllArticles(),
  ]);

  const categories: MetadataRoute.Sitemap = allCategories.map((c) => ({
    url: `${base}/cua-hang/${c.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const brands: MetadataRoute.Sitemap = allBrands.map((b) => ({
    url: `${base}/cua-hang/hang/${b.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.75,
  }));

  const products: MetadataRoute.Sitemap = allProducts.map((p) => ({
    url: `${base}/san-pham/${p.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const articles: MetadataRoute.Sitemap = allArticles.map((a) => ({
    url: `${base}/tin-tuc/${a.slug}`,
    lastModified: new Date(a.publishedAt),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...STATIC, ...categories, ...brands, ...products, ...articles];
}
