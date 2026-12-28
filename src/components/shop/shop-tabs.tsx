"use client";

import * as React from "react";
import { cn } from "@/lib/cn";

type ShopTab = {
  label: string;
  /** Nội dung render sẵn từ server. */
  content: React.ReactNode;
};

export function ShopTabs({ tabs }: { tabs: ShopTab[] }) {
  const [active, setActive] = React.useState(0);

  return (
    <div className="space-y-6">
      <div className="mx-auto flex w-fit rounded-full border border-border-soft bg-surface-container-lowest p-1">
        {tabs.map(({ label }, index) => (
          <button
            key={label}
            type="button"
            aria-pressed={index === active}
            onClick={() => setActive(index)}
            className={cn(
              "rounded-full px-4 py-2.5 text-sm font-semibold transition-colors md:px-6",
              index === active
                ? "bg-primary text-on-primary"
                : "text-text-muted hover:text-text-primary",
            )}
          >
            {label}
          </button>
        ))}
      </div>
      <div key={active} className="animate-fade-in">
        {tabs[active].content}
      </div>
    </div>
  );
}
