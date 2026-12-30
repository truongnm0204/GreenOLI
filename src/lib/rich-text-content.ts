type RichTextNode = { type?: string; text?: string; children?: RichTextNode[] };

/** Các node chỉ bọc nội dung: tự nó không hiển thị gì nếu bên trong trống. */
const WRAPPER_TYPES = new Set(["root", "paragraph", "heading", "quote", "list", "listitem", "link", "autolink", "table", "tablerow", "tablecell"]);

const nodeHasContent = (node: RichTextNode): boolean => {
  if (node.type === "text") return Boolean(node.text?.trim());
  if (node.type === "linebreak" || node.type === "tab") return false;
  if (!node.type || WRAPPER_TYPES.has(node.type)) return (node.children ?? []).some(nodeHasContent);
  return true; // ảnh, video, block...
};

/** false khi editor chỉ còn các đoạn trống (mở bài viết rồi xoá hết chữ vẫn lưu lại đoạn trống). */
export const hasRichTextContent = (value: unknown): boolean => {
  const root = (value as { root?: RichTextNode } | null | undefined)?.root;
  return Boolean(root && nodeHasContent(root));
};
