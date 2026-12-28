import { Lightbulb, ShieldCheck, Target } from "lucide-react";
import { Card } from "@/components/ui/card";
import { MotionWrapper } from "@/components/ui/motion-wrapper";
import { SectionHeader } from "@/components/ui/section-header";

const PILLARS = [
  {
    icon: Lightbulb,
    title: "Tầm nhìn",
    body: "Trở thành đơn vị dẫn đầu Việt Nam trong cung cấp giải pháp kiểm soát côn trùng và động vật gây hại theo chuẩn quốc tế",
  },
  {
    icon: Target,
    title: "Sứ mệnh",
    body: "Cung cấp các sản phẩm chất lượng cao, an toàn cho con người và môi trường vì một mục tiêu Việt Nam xanh",
  },
  {
    icon: ShieldCheck,
    title: "Giá trị cốt lõi",
    body: "Chính trực · Khoa học · Bền vững · Tận tâm. Mỗi sản phẩm trên kệ Oli Xanh đều được lựa chọn nghiêm ngặt theo bốn nguyên tắc này.",
  },
];

export function VisionMissionSection() {
  return (
    <section className="brand-panel py-12 md:py-16">
      <div className="container-page">
        <SectionHeader
          theme="dark"
          title="Khoa học vì sức khỏe cộng đồng và môi trường bền vững"
        />
        <div className="grid gap-4 md:grid-cols-3 md:gap-6">
          {PILLARS.map(({ icon: Icon, title, body }, idx) => (
            <MotionWrapper key={title} delay={idx * 0.08} className="h-full">
              <Card className="h-full space-y-4">
                <span className="grid size-12 place-items-center rounded-2xl bg-primary/15 text-primary-dark">
                  <Icon className="size-6" aria-hidden />
                </span>
                <h3 className="text-xl font-bold text-text-primary">{title}</h3>
                <p className="leading-relaxed text-text-muted">{body}</p>
              </Card>
            </MotionWrapper>
          ))}
        </div>
      </div>
    </section>
  );
}
