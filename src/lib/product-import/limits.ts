/** Giới hạn dung lượng tải lên, dùng chung cho form admin và API. */
export const MAX_EXCEL_MB = 8;
export const MAX_ZIP_MB = 150;
/** ZIP được gửi thành nhiều phần: Next chỉ giữ 10 MB đầu của mỗi request đi qua middleware. */
export const CHUNK_BYTES = 8 * 1024 * 1024;
