import Script from "next/script";
import { HelpCircle } from "lucide-react";
import { HOME_FAQS } from "@/data/faq";
import { faqPageSchema } from "@/lib/json-ld";
import { MotionWrapper } from "@/components/ui/motion-wrapper";
import { SectionHeader } from "@/components/ui/section-header";
import { Button } from "@/components/ui/button";

export function FaqSection() {
  return (
    <section
      className="pt-12 md:pt-16"
      aria-labelledby="faq-heading"
    >
      <div className="container-page">
        <SectionHeader
          id="faq-heading"
          title="Câu hỏi thường gặp"
          description="Một số thắc mắc phổ biến về sản phẩm, tư vấn và hợp tác với Oli Xanh."
          align="center"
        />

        <div className="mx-auto max-w-3xl space-y-3">
          {HOME_FAQS.map((item, idx) => (
            <MotionWrapper key={item.id} delay={Math.min(0.04 * idx, 0.2)} direction="up">
              <details className="group rounded-2xl border border-border-soft/80 bg-white px-5 py-1 shadow-sm open:shadow-ambient transition-shadow">
                <summary className="cursor-pointer list-none py-4 font-semibold text-text-primary marker:content-none flex items-start gap-3 [&::-webkit-details-marker]:hidden">
                  <HelpCircle
                    className="mt-0.5 size-5 shrink-0 text-primary-dark opacity-80"
                    aria-hidden
                  />
                  <span className="flex-1 text-left leading-snug">
                    {item.question}
                  </span>
                  <span
                    className="mt-0.5 text-xl font-light leading-none text-primary-dark transition-transform group-open:rotate-45"
                    aria-hidden
                  >
                    +
                  </span>
                </summary>
                <div className="border-t border-border-soft/60 pb-4 pl-8 pr-2 pt-3 text-sm leading-relaxed text-text-muted md:text-base">
                  {item.answer}
                </div>
              </details>
            </MotionWrapper>
          ))}
        </div>

        <MotionWrapper
          delay={0.1}
          direction="up"
          className="mt-8 flex justify-center"
        >
          <Button href="/lien-he">
            Vẫn cần tư vấn? Liên hệ ngay
          </Button>
        </MotionWrapper>
      </div>

      <Script
        id="ld-faq"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqPageSchema(HOME_FAQS)),
        }}
      />
    </section>
  );
}
