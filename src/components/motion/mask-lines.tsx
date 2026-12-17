"use client";

import { motion, useInView, useReducedMotion } from "framer-motion";
import { type ReactNode, useRef } from "react";

interface MaskLinesProps {
  lines: readonly ReactNode[];
  className?: string;
  lineClassName?: string;
  delay?: number;
  stagger?: number;
  as?: "div" | "h1" | "h2";
  lead?: ReactNode;
}

/** Lines that slide up out of an overflow mask once in view. */
export function MaskLines({
  lines,
  className,
  lineClassName,
  delay = 0,
  stagger = 0.09,
  as = "div",
  lead,
}: MaskLinesProps) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement & HTMLHeadingElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px -10% 0px" });
  const Tag = as;
  return (
    <Tag ref={ref} className={className}>
      {lead}
      {lines.map((line, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static line list
        <span key={i} className="line-mask">
          <motion.span
            className={`block ${lineClassName ?? ""}`}
            initial={!reduced && { y: "110%" }}
            animate={inView || reduced ? { y: "0%" } : undefined}
            transition={{
              duration: 1.05,
              delay: delay + i * stagger,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}
