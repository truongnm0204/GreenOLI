"use client";

import * as React from "react";
import { SITE_CONFIG } from "@/data/site-config";
import { trackPhoneClick } from "@/lib/analytics";

/** Các số hotline bấm gọi được. `source` là nhãn vị trí gửi về analytics. */
export function HotlineLinks({ source }: { source: string }) {
  return SITE_CONFIG.hotlines.map((h, idx) => (
    <React.Fragment key={h.tel}>
      {idx > 0 ? <span aria-hidden>-</span> : null}
      <a
        href={`tel:${h.tel}`}
        className="hover:underline"
        onClick={() => trackPhoneClick(`${source}:${h.label}`)}
      >
        {h.label}
      </a>
    </React.Fragment>
  ));
}
