import sharp from "sharp";

const GRID = 64;
/** Nén lại cùng một ảnh lệch tối đa khoảng 13 ở mỗi ô (thang 0-255), để dư gấp đôi. */
const MAX_CELL_DIFFERENCE = 24;

/** Thu ảnh về lưới nhỏ: nhiễu do nén bị san phẳng, khác biệt nhìn thấy được thì còn. */
const toGrid = (image: Buffer) =>
  sharp(image)
    .flatten({ background: "#ffffff" })
    .toColourspace("srgb")
    .resize(GRID, GRID, { fit: "fill" })
    .raw()
    .toBuffer();

/**
 * Hai file có cùng hình không. Không so dung lượng hay hash: cùng ảnh gốc nhưng khác phiên bản
 * sharp/libwebp thì byte khác nhau.
 */
export async function isSamePicture(a: Buffer, b: Buffer): Promise<boolean> {
  if (a.equals(b)) return true;
  try {
    const [gridA, gridB] = await Promise.all([toGrid(a), toGrid(b)]);
    return gridA.length === gridB.length && gridA.every((value, i) => Math.abs(value - gridB[i]) <= MAX_CELL_DIFFERENCE);
  } catch {
    // File cũ trên đĩa hỏng: coi như khác để người dùng được cảnh báo.
    return false;
  }
}
