import { Mail, PhoneCall, Truck } from "lucide-react";
import { SITE_CONFIG } from "@/data/site-config";
import { HotlineLinks } from "./hotline-links";

/** Dải hotline nhỏ phía trên menu (desktop). */
export function SiteTopbar() {
  return (
    <div className="hidden h-9 bg-primary-dark text-xs text-white/90 lg:block">
      <div className="container-page flex h-full items-center justify-between">
        <div className="flex items-center gap-7">
          <div className="flex items-center gap-2">
            <PhoneCall className="size-4 animate-phone-ring text-primary-light" aria-hidden />
            <span className="size-1.5 rounded-full bg-emerald-400" aria-hidden />
            Hotline
            <span className="flex gap-1.5 text-[13px] font-bold text-primary-light">
              <HotlineLinks source="header" />
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Truck className="size-4 animate-truck-drive text-primary-light" aria-hidden />
            Giao hàng toàn quốc
            <span className="text-[13px] font-bold text-primary-light">Nhận hàng 24/7</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {SITE_CONFIG.workingHours ? <span>{SITE_CONFIG.workingHours}</span> : null}
          {SITE_CONFIG.email ? (
            <a
              href={`mailto:${SITE_CONFIG.email}`}
              className="flex items-center gap-1.5 hover:underline"
            >
              <Mail className="size-3.5" aria-hidden />
              {SITE_CONFIG.email}
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
}
