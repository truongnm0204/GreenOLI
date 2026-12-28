/** Chuẩn hóa để tìm không phân biệt hoa/thường và dấu: "Diệt Chuột" -> "diet chuot". */
export const foldSearchText = (text: string): string =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/gi, "d")
    .toLowerCase();

type SearchableProduct = {
  name?: string | null;
  shortDescription?: string | null;
  tags?: Array<{ value?: string | null }> | null;
};

/** Nội dung cột `search_text`: tên, mô tả ngắn, thẻ; mỗi phần một dòng để từ khóa không khớp vắt ngang. */
export const productSearchText = ({ name, shortDescription, tags }: SearchableProduct): string =>
  foldSearchText(
    [name, shortDescription, ...(tags ?? []).map((tag) => tag.value)].filter(Boolean).join("\n"),
  );
