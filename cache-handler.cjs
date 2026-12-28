/**
 * Cache ISR chỉ giữ trong RAM (LRU, giới hạn bởi `cacheMaxMemorySize`), không ghi đĩa: từ khóa
 * tìm kiếm là vô hạn nên bot có thể làm đầy đĩa VPS.
 *
 * Không dùng `experimental.isrFlushToDisk: false` vì cờ đó tắt luôn cache đĩa của next/image,
 * khiến ảnh bị nén lại ở mỗi lượt xem.
 */
// eslint-disable-next-line @typescript-eslint/no-require-imports -- Next nạp file này bằng CommonJS, ngoài bundle.
const { default: FileSystemCache } = require("next/dist/server/lib/incremental-cache/file-system-cache");

module.exports = class MemoryOnlyIsrCache extends FileSystemCache {
  constructor(context) {
    super({ ...context, flushToDisk: false });
  }
};
