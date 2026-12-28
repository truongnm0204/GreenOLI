import { Breadcrumb, type BreadcrumbItem } from "@/components/ui/breadcrumb";

type PageHeaderProps = {
  /** Bỏ trống khi trang đã có H1 riêng (vd trang SP) — chỉ hiện breadcrumb. */
  title?: string;
  description?: string;
  breadcrumb: BreadcrumbItem[];
  /** panel: dải nền đậm của theme; plain: tiêu đề gọn trên nền trang. */
  tone?: "plain" | "panel";
};

/** Đầu trang dùng chung cho mọi trang con. */
export function PageHeader({ title, description, breadcrumb, tone = "plain" }: PageHeaderProps) {
  if (tone === "panel") {
    return (
      <header>
        <Breadcrumb items={breadcrumb} className="container-page py-5" />
        <div className="brand-panel py-9 md:py-12">
          <div className="container-page">
            <h1 className="text-3xl font-bold text-primary-light md:text-[2.75rem] md:leading-tight">
              {title}
            </h1>
            {description ? <p className="mt-3 max-w-2xl">{description}</p> : null}
          </div>
        </div>
      </header>
    );
  }
  return (
    <header className="container-page pt-5">
      <Breadcrumb items={breadcrumb} />
      {title ? (
        <h1 className="mt-6 max-w-4xl text-3xl font-bold text-primary-dark text-balance md:text-[2.6rem] md:leading-tight">
          {title}
        </h1>
      ) : null}
      {description ? <p className="mt-2 max-w-2xl text-text-muted">{description}</p> : null}
    </header>
  );
}
