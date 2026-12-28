import CategoryPage, { generateMetadata as categoryMetadata } from "../page";

/** Bản tĩnh (ISR) của trang danh mục khi URL không có bộ lọc. Xem ../../tat-ca/page.tsx. */
export const revalidate = 300;

type Props = { params: Promise<{ category: string }> };

export const generateStaticParams = async (): Promise<Array<{ category: string }>> => [];

const noFilters = Promise.resolve({});

export const generateMetadata = ({ params }: Props) =>
  categoryMetadata({ params, searchParams: noFilters });

export default function UnfilteredCategoryPage({ params }: Props) {
  return CategoryPage({ params, searchParams: noFilters });
}
