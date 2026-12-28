import { Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SITE_CONFIG, primaryTelHref } from "@/data/site-config";

export function ContactCta() {
  return (
    <section className="container-page py-12 md:py-16">
      <div className="brand-panel flex flex-col gap-6 rounded-3xl px-6 py-8 md:flex-row md:items-center md:justify-between md:px-14 md:py-12">
        <div>
          <h2 className="text-2xl font-bold text-primary-light md:text-[1.75rem]">
            Cần tư vấn cho công trình?
          </h2>
          <p className="mt-2">Liên hệ đội ngũ kỹ thuật của Oli Xanh.</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button href={primaryTelHref()} variant="accent" className="h-12">
            <Phone className="size-4" aria-hidden />
            {SITE_CONFIG.hotlines[0].label}
          </Button>
          <Button href="/lien-he" variant="glass" className="h-12">
            Để lại thông tin
          </Button>
        </div>
      </div>
    </section>
  );
}
