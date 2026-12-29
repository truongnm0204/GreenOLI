import { notFound } from "next/navigation";
import { getArticleBySlug } from "@/data/articles";

/**
 * Chặn bài viết không tồn tại ở layout, tức là phía trên loading.tsx: khi màn chờ
 * đã được gửi đi thì mã trả về bị chốt là 200, notFound() trong page không đổi được nữa.
 */
export default async function ArticleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!(await getArticleBySlug(slug))) notFound();
  return children;
}
