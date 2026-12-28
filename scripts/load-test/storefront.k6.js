/**
 * Load test storefront: 100 người dùng đồng thời.
 *   k6 run -e BASE_URL=https://staging.example.com scripts/load-test/storefront.k6.js
 *   MODE=browse (mặc định): có thời gian đọc trang 1-3s, lần đầu tải cả JS/CSS/ảnh.
 *   MODE=stress: không nghỉ, chỉ tải HTML — tìm trần chịu tải.
 *   SEARCH=random: từ khóa 2 chữ cái ngẫu nhiên thay cho 5 từ cố định, phần lớn không có sẵn trong cache.
 */
import http from "k6/http";
import { check, sleep } from "k6";

const BASE = (__ENV.BASE_URL || "http://localhost:3000").replace(/\/+$/, "");
const STRESS = __ENV.MODE === "stress";
const VUS = Number(__ENV.VUS || 100);

export const options = {
  scenarios: {
    storefront: {
      executor: "ramping-vus",
      startVUs: 0,
      stages: [
        { duration: "5s", target: VUS },
        { duration: __ENV.DURATION || (STRESS ? "20s" : "40s"), target: VUS },
      ],
      gracefulRampDown: "0s",
      gracefulStop: "15s",
    },
  },
  summaryTrendStats: ["avg", "med", "p(95)", "p(99)", "max"],
  thresholds: {
    http_req_failed: ["rate<0.01"],
    "http_req_duration{kind:html}": ["p(95)<1000"],
    // Khai báo để k6 in số liệu riêng từng loại trang/asset.
    "http_req_duration{kind:asset}": ["p(95)<3000"],
    "http_req_duration{asset:build}": ["p(95)<3000"],
    "http_req_duration{asset:image}": ["p(95)<3000"],
    "http_req_duration{page:home}": ["p(95)<1000"],
    "http_req_duration{page:shop}": ["p(95)<1000"],
    "http_req_duration{page:category}": ["p(95)<1000"],
    "http_req_duration{page:product}": ["p(95)<1000"],
    "http_req_duration{page:search}": ["p(95)<1500"],
    "http_reqs{kind:html}": ["count>0"],
  },
};

const locs = (xml) => [...xml.matchAll(/<loc>[^<]*?:\/\/[^/<]+([^<]*)<\/loc>/g)].map((m) => m[1]);
const uniq = (items) => [...new Set(items)];

/** Lấy slug thật từ trang cửa hàng (không phụ thuộc sitemap/seed). */
export function setup() {
  const html = [1, 2, 3].map((p) => http.get(`${BASE}/cua-hang?sort=name-asc&page=${p}`).body).join("");
  const sitemap = http.get(`${BASE}/sitemap.xml`).body || "";
  const products = uniq([
    ...[...html.matchAll(/href="(\/san-pham\/[^"?#]+)"/g)].map((m) => m[1]),
    ...locs(sitemap).filter((p) => p.startsWith("/san-pham/")),
  ]);
  const categories = uniq(
    [...html.matchAll(/href="(\/cua-hang\/(?!hang\/)[^"?#/]+)"/g)].map((m) => m[1]),
  );
  if (!products.length || !categories.length) throw new Error("Không tìm thấy sản phẩm/danh mục để test");
  return { products, categories };
}

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const TERMS = ["icon", "gel", "chuột", "muỗi", "bayer"];
const LETTERS = "abcdefghijklmnopqrstuvwxyz".split("");
const searchTerm = () => (__ENV.SEARCH === "random" ? pick(LETTERS) + pick(LETTERS) : pick(TERMS));

function nextPage({ products, categories }) {
  const r = Math.random();
  if (r < 0.25) return ["home", "/"];
  if (r < 0.45) return ["shop", "/cua-hang"];
  if (r < 0.6) return ["category", pick(categories)];
  if (r < 0.9) return ["product", pick(products)];
  return ["search", `/cua-hang?q=${encodeURIComponent(searchTerm())}`];
}

/** JS/CSS/font + 6 ảnh đầu, giống lần truy cập đầu của trình duyệt. */
function loadAssets(html) {
  const files = html.match(/\/_next\/static\/[^"'\\\s)]+\.(?:js|css|woff2)/g) || [];
  const images = [...html.matchAll(/<img[^>]+src="([^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, "&"));
  const urls = uniq([...files, ...uniq(images).filter((u) => u.startsWith("/")).slice(0, 6)]);
  const headers = { Accept: "image/avif,image/webp,*/*", "Accept-Encoding": "gzip" };
  const res = http.batch(urls.map((u) => {
    const asset = u.startsWith("/_next/static/") ? "build" : "image";
    return ["GET", BASE + u, null, { headers, tags: { kind: "asset", asset, name: asset } }];
  }));
  check(res, { "asset 200": (all) => all.every((x) => x.status === 200) });
}

export default function (data) {
  const [page, path] = nextPage(data);
  const res = http.get(BASE + path, {
    headers: { "Accept-Encoding": "gzip", Accept: "text/html" },
    tags: { kind: "html", page, name: page },
  });
  check(res, { "html 200": (r) => r.status === 200 });
  if (STRESS) return;
  if (__ITER === 0 && res.status === 200) loadAssets(res.body);
  sleep(1 + Math.random() * 2);
}
