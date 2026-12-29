import { notFound } from "next/navigation";
import { getCategoryBySlug } from "@/data/categories";

/**
 * Chặn danh mục không tồn tại ở layout, tức là phía trên loading.tsx: khi màn chờ
 * đã được gửi đi thì mã trả về bị chốt là 200, notFound() trong page không đổi được nữa.
 */
export default async function CategoryLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  if (!(await getCategoryBySlug(category))) notFound();
  return children;
}
