/** Kiểu dữ liệu dùng chung cho luồng nhập sản phẩm từ Excel (script CLI + trang admin). */

export type ParsedCategory = {
  slug: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  longDescription: string;
  heroImage: string;
  iconKey: string;
};

export type ParsedPackagingOption = {
  quantity?: number;
  unit: string;
  customLabel: string;
  image: string;
};

export type ParsedProduct = {
  slug: string;
  name: string;
  category: string;
  brand: string;
  shortDescription: string;
  longDescription: string;
  composition: string;
  usage: string;
  warning: string;
  packaging: string;
  heroImage: string;
  /** undefined = file không có sheet tương ứng → giữ nguyên dữ liệu đang có trong CMS. */
  gallery?: string[];
  specs?: { label: string; value: string }[];
  tags?: string[];
  certifications?: string[];
  packagingOptions?: ParsedPackagingOption[];
  /** Lỗi khiến riêng sản phẩm này không nhập được. */
  errors: string[];
};

export type ParsedBrand = { slug: string; name: string; tagline: string; description: string };

export type ParsedWorkbook = {
  categories: ParsedCategory[];
  brands: ParsedBrand[];
  products: ParsedProduct[];
  /** Lỗi cấu trúc file: chặn toàn bộ lần nhập. */
  fatalErrors: string[];
  warnings: string[];
};

export type ImportAction = "created" | "updated" | "error";

export type ImportItem = {
  type: "category" | "brand" | "product";
  slug: string;
  name: string;
  action: ImportAction;
  error?: string;
  /** Các trường nội dung còn trống trong Excel, cần bổ sung sau. */
  emptyFields?: string[];
};

export type ImportResult = {
  dryRun: boolean;
  items: ImportItem[];
  media: { uploaded: number; reused: number };
  warnings: string[];
  fatalErrors: string[];
  /** Sản phẩm đang có trong CMS nhưng không có trong file (chỉ báo, không xoá). */
  notInFile: { slug: string; name: string }[];
};
