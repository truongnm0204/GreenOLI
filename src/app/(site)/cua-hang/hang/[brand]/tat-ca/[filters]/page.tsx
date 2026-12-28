import BrandPage, { generateMetadata as brandMetadata } from "../../page";
import { decodeListingFilters } from "@/lib/listing-filters";

/** Bản ISR của trang hãng có bộ lọc/tìm kiếm. Xem ../../../../tat-ca/[filters]/page.tsx. */
export const revalidate = 300;

type Params = { brand: string; filters: string };
type Props = { params: Promise<Params> };

export const generateStaticParams = async (): Promise<Params[]> => [];

const toProps = ({ params }: Props) => ({
  params,
  searchParams: params.then(({ filters }) => decodeListingFilters(filters)),
});

export const generateMetadata = (props: Props) => brandMetadata(toProps(props));

export default function FilteredBrandPage(props: Props) {
  return BrandPage(toProps(props));
}
