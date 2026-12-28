import { notFound } from "next/navigation";

/** URL không khớp trang nào: hiện trang 404 của site (có header, footer, theme). */
export default function UnknownPage() {
  notFound();
}
