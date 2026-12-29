"use client";

import * as React from "react";

/** true từ lúc phần tử sắp cuộn tới và giữ nguyên. `rootRef`: khung cuộn; bỏ trống = cửa sổ. */
export function useInView(
  ref: React.RefObject<HTMLElement | null>,
  rootRef?: React.RefObject<HTMLElement | null>,
): boolean {
  const [inView, setInView] = React.useState(false);

  React.useEffect(() => {
    const element = ref.current;
    if (!element || inView) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setInView(true);
      },
      { root: rootRef?.current ?? null, rootMargin: "600px 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, rootRef, inView]);

  return inView;
}
