import BrandPage, { generateMetadata as brandMetadata } from "../page";

/** Bản tĩnh (ISR) của trang hãng khi URL không có bộ lọc. Xem ../../../tat-ca/page.tsx. */
export const revalidate = 300;

type Props = { params: Promise<{ brand: string }> };

export const generateStaticParams = async (): Promise<Array<{ brand: string }>> => [];

const noFilters = Promise.resolve({});

export const generateMetadata = ({ params }: Props) =>
  brandMetadata({ params, searchParams: noFilters });

export default function UnfilteredBrandPage({ params }: Props) {
  return BrandPage({ params, searchParams: noFilters });
}
