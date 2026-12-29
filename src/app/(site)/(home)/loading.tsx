import { PageLoading } from "@/components/layout/page-loading";

// Đặt trong nhóm (home): nếu để ở (site), trang 404 sẽ bị trả về mã 200.
export default function Loading() {
  return <PageLoading variant="home" />;
}
