import { notFound } from "next/navigation";
import { getProductBySlug } from "@/data/products";

/**
 * Chặn sản phẩm không tồn tại ở layout, tức là phía trên loading.tsx: khi màn chờ
 * đã được gửi đi thì mã trả về bị chốt là 200, notFound() trong page không đổi được nữa.
 */
export default async function ProductLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ product: string }>;
}) {
  const { product } = await params;
  if (!(await getProductBySlug(product))) notFound();
  return children;
}
