"use client";

import { Target, Lightbulb, ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/card";
import { MotionWrapper } from "@/components/ui/motion-wrapper";
import { SectionHeader } from "@/components/ui/section-header";
import { AnimatedText } from "@/components/motion/animated-text";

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
    <section className="relative bg-primary-dark overflow-hidden py-16 md:py-24 pt-32 tet:pt-16 tet:md:pt-20">

      {/* Spotlight effect placeholder (static centered glow) */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-primary/20 blur-[120px] rounded-full pointer-events-none" />
      
      <div className="container-page relative z-10">
        <SectionHeader 
          eyebrow="Định hướng chiến lược"
          title={
            <>
              <AnimatedText 
                text="Khoa học vì sức khỏe cộng đồng" 
                delay={0.1} 
                className="md:whitespace-nowrap"
              />
              <AnimatedText 
                text="và môi trường bền vững" 
                delay={0.2} 
                className="text-white/90 md:whitespace-nowrap mt-1 md:mt-2" 
              />
            </>
          }
          theme="dark"
          align="left"
          className="max-w-5xl mb-12 md:mb-16"
          titleClassName="text-2xl sm:text-3xl md:text-4xl lg:text-5xl"
        />
        
        <div className="grid gap-6 md:grid-cols-3">
          {PILLARS.map(({ icon: Icon, title, body }, idx) => (
            <MotionWrapper key={title} delay={idx * 0.08} direction="up" className="h-full">
              <Card className="space-y-5 h-full hover-card-effect border-none bg-surface/95 backdrop-blur-sm shadow-xl p-8 transition-all hover:-translate-y-2">
                <span className="grid size-16 place-items-center rounded-2xl bg-primary/15 text-primary-dark shadow-inner">
                  <Icon className="size-8" aria-hidden />
                </span>
                <h3 className="font-bold text-2xl text-text-primary">{title}</h3>
                <p className="text-text-muted leading-relaxed text-lg">{body}</p>
              </Card>
            </MotionWrapper>
          ))}
        </div>
      </div>
    </section>
  );
}


