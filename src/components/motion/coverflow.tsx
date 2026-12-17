"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { type ReactNode, type RefObject, useRef } from "react";

interface CoverflowProps {
  container: RefObject<HTMLElement | null>;
  children: ReactNode;
  className?: string;
}

function Coverflow({ container, children, className }: CoverflowProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollXProgress } = useScroll({
    container,
    target: ref,
    axis: "x",
    offset: ["start end", "end start"],
  });
  const scale = useTransform(scrollXProgress, [0, 0.5, 1], [0.86, 1, 0.86]);
  const rotateY = useTransform(scrollXProgress, [0, 0.5, 1], [24, 0, -24]);
  const opacity = useTransform(scrollXProgress, [0, 0.5, 1], [0.45, 1, 0.45]);
  return (
    <motion.div
      ref={ref}
      style={{ scale, rotateY, opacity, transformPerspective: 1000 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Coverflow tilt inside a horizontal scroller; a plain div without one. */
export function MaybeCoverflow({
  container,
  children,
  className,
}: {
  container?: RefObject<HTMLElement | null>;
  children: ReactNode;
  className?: string;
}) {
  return container ? (
    <Coverflow container={container} className={className}>
      {children}
    </Coverflow>
  ) : (
    <div className={className}>{children}</div>
  );
}
