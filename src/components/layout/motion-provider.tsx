"use client";

import * as React from "react";
import { MotionConfig } from "framer-motion";

/** Mọi hiệu ứng framer-motion tôn trọng thiết lập giảm chuyển động của người dùng. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
