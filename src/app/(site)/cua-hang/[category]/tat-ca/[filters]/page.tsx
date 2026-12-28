import CategoryPage, { generateMetadata as categoryMetadata } from "../../page";
import { decodeListingFilters } from "@/lib/listing-filters";

/** Bản ISR của trang danh mục có bộ lọc/tìm kiếm. Xem ../../../tat-ca/[filters]/page.tsx. */
export const revalidate = 300;

type Params = { category: string; filters: string };
type Props = { params: Promise<Params> };

export const generateStaticParams = async (): Promise<Params[]> => [];

const toProps = ({ params }: Props) => ({
  params,
  searchParams: params.then(({ filters }) => decodeListingFilters(filters)),
});

export const generateMetadata = (props: Props) => categoryMetadata(toProps(props));

export default function FilteredCategoryPage(props: Props) {
  return CategoryPage(toProps(props));
}
