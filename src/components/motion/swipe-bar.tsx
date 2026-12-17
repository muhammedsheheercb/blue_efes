"use client";

import { motion, useScroll, useSpring } from "framer-motion";
import type { RefObject } from "react";

interface SwipeBarProps {
  container: RefObject<HTMLElement | null>;
  hint: string;
  tone?: "dark" | "light";
}

export function SwipeBar({ container, hint, tone = "dark" }: SwipeBarProps) {
  const { scrollXProgress } = useScroll({ container, axis: "x" });
  const scaleX = useSpring(scrollXProgress, { stiffness: 260, damping: 32 });
  return (
    <div className="relative mt-5 flex items-center gap-4">
      <div
        className={`relative h-[2px] flex-1 overflow-hidden rounded-full ${tone === "dark" ? "bg-paper/15" : "bg-ink/15"}`}
      >
        <motion.span
          style={{ scaleX }}
          className="absolute inset-0 origin-left rounded-full bg-gold"
        />
      </div>
      <p
        className={`label flex shrink-0 items-center gap-2 ${tone === "dark" ? "text-paper/60" : "text-ink/60"}`}
      >
        {hint}{" "}
        <span aria-hidden className="nudge-x text-gold">
          →
        </span>
      </p>
    </div>
  );
}
