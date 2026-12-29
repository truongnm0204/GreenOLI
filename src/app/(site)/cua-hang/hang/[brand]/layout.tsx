import { notFound } from "next/navigation";
import { getBrandBySlug } from "@/data/brands";

/**
 * Chặn hãng không tồn tại ở layout, tức là phía trên loading.tsx: khi màn chờ
 * đã được gửi đi thì mã trả về bị chốt là 200, notFound() trong page không đổi được nữa.
 */
export default async function BrandLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ brand: string }>;
}) {
  const { brand } = await params;
  if (!(await getBrandBySlug(brand))) notFound();
  return children;
}
