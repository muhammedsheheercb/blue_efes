"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { type ReactNode, useRef } from "react";
import { useIsWide } from "@/hooks/use-is-wide";

function UnfoldMotion({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start 0.35"],
  });
  const scale = useTransform(scrollYProgress, [0, 1], [0.86, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [70, 0]);
  const opacity = useTransform(scrollYProgress, [0, 0.5, 1], [0.35, 0.9, 1]);
  return (
    <motion.div
      ref={ref}
      style={{ scale, y, opacity, transformOrigin: "50% 0%" }}
    >
      {children}
    </motion.div>
  );
}

/** On narrow screens, sections unfold (scale/rise) as they scroll in. */
export function Unfold({ children }: { children: ReactNode }) {
  const wide = useIsWide();
  const reduced = useReducedMotion();
  return wide || reduced ? children : <UnfoldMotion>{children}</UnfoldMotion>;
}
