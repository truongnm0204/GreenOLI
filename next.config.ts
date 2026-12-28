import type { NextConfig } from "next";
import { withPayload } from "@payloadcms/next/withPayload";

const nextConfig: NextConfig = {
  // Docker runner uses `next start` + prod node_modules so `payload migrate`
  // works at container boot. Do not set output:"standalone" unless the image
  // CMD switches to `node server.js` and still ships a Payload CLI path.
  serverExternalPackages: ["sharp"],
  poweredByHeader: false,
  // Trên VPS Caddy đã nén, đặt NEXT_COMPRESS=false để Node không nén lặp lại.
  compress: process.env.NEXT_COMPRESS !== "false",
  images: {
    formats: ["image/avif", "image/webp"],
    // Mặc định 60 giây khiến ảnh bị mã hoá lại liên tục. 1 ngày: đủ lâu để đỡ CPU,
    // đủ ngắn khi admin thay ảnh trùng tên file.
    minimumCacheTTL: 86_400,
    // Chặn việc tạo vô số biến thể (?x=1..N, q=1..100) làm đầy đĩa và tốn CPU.
    qualities: [60, 75, 100],
    localPatterns: [{ pathname: "/**", search: "" }],
    remotePatterns: [
      // Stitch placeholder seed images we use during UI phase.
      { protocol: "https", hostname: "picsum.photos" },
      { protocol: "https", hostname: "fastly.picsum.photos" },
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
      // Compat tạm: DB vẫn còn URL Cloudinary cũ (media.url).
      // Upload mới đã local (/api/media/file/...). Xóa dòng này sau khi re-upload hết ảnh.
      { protocol: "https", hostname: "res.cloudinary.com" },
      // Ảnh local served qua Payload API (serverURL + /api/media/file/...)
      { protocol: "http", hostname: "localhost" },
      { protocol: "http", hostname: "127.0.0.1" },
    ],
  },
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
  async rewrites() {
    return [
      {
        source: "/ve-oli-xanh",
        destination: "/gioi-thieu",
      },
      {
        source: "/cuahang",
        destination: "/cua-hang",
      },
    ];
  },
};

export default withPayload(nextConfig);
