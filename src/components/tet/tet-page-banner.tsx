import { Breadcrumb, type BreadcrumbItem } from "@/components/ui/breadcrumb";
import { SpringBackdrop } from "./tet-panels";

type TetPageBannerProps = {
  title: string;
  description: string;
  breadcrumb?: BreadcrumbItem[];
  /** emerald: dải nền xanh có dê vàng chìm; paper: tiêu đề gọn trên nền giấy. */
  tone?: "paper" | "emerald";
};

/** Đầu trang con của giao diện Tết. */
export function TetPageBanner({
  title,
  description,
  breadcrumb = [],
  tone = "paper",
}: TetPageBannerProps) {
  if (tone === "emerald") {
    return (
      <header>
        <Breadcrumb items={breadcrumb} className="container-page py-5" />
        <div className="tet-emerald-panel py-9 md:py-12">
          <SpringBackdrop />
          <div className="container-page">
            <h1 className="text-3xl font-bold text-[#f3d194] md:text-[2.75rem] md:leading-tight">
              {title}
            </h1>
            <p className="mt-3 max-w-2xl">{description}</p>
          </div>
        </div>
      </header>
    );
  }
  return (
    <header className="container-page pt-5">
      <Breadcrumb items={breadcrumb} />
      <h1 className="mt-6 text-3xl font-bold text-primary-dark md:text-[2.6rem] md:leading-tight">
        {title}
      </h1>
      <p className="mt-2 max-w-2xl text-text-muted">{description}</p>
    </header>
  );
}
