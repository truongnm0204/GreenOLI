import ShopPage, { generateMetadata as shopMetadata } from "../../page";
import { decodeListingFilters } from "@/lib/listing-filters";

/**
 * Bản ISR của /cua-hang?q=...&page=... Middleware gói bộ lọc vào đường dẫn nên trang không đọc
 * searchParams: nhiều người cùng tìm một từ khóa chỉ render một lần.
 */
export const revalidate = 300;

type Props = { params: Promise<{ filters: string }> };

export const generateStaticParams = async (): Promise<Array<{ filters: string }>> => [];

const toProps = ({ params }: Props) => ({
  searchParams: params.then(({ filters }) => decodeListingFilters(filters)),
});

export const generateMetadata = (props: Props) => shopMetadata(toProps(props));

export default function FilteredShopPage(props: Props) {
  return ShopPage(toProps(props));
}
