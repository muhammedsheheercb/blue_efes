"use client";

import { type MotionValue, motion } from "framer-motion";
import type { CSSProperties } from "react";
import { BOOK } from "@/content/copy";
import { useClampedTransform } from "./clamped-transform";

interface KineticLetterProps {
  ch: string;
  index: number;
  total: number;
  progress: MotionValue<number>;
  /** 1 = letters flip up from below, -1 = flip down from above. */
  from: number;
  className?: string;
  style?: CSSProperties;
  still: boolean;
}

function KineticLetter({
  ch,
  index,
  total,
  progress,
  from,
  className,
  style,
  still,
}: KineticLetterProps) {
  const start = (index / total) * 0.62;
  const end = start + 0.38;
  const rotateX = useClampedTransform(progress, [start, end], [96 * from, 0]);
  const y = useClampedTransform(
    progress,
    [start, end],
    [`${55 * from}%`, "0%"],
  );
  const opacity = useClampedTransform(progress, [start, start + 0.12], [0, 1]);
  if (ch === " ") return <span className="inline-block w-[0.22em]" />;
  return (
    <motion.span
      style={
        still
          ? style
          : {
              ...style,
              rotateX,
              y,
              opacity,
              transformPerspective: 900,
              transformOrigin: from === 1 ? "50% 100%" : "50% 0%",
            }
      }
      className={`inline-block transition-[color,translate] duration-500 ease-out-expo will-change-transform hover:-translate-y-[0.05em] ${className ?? ""}`}
    >
      {ch}
    </motion.span>
  );
}

interface KineticTextProps {
  progress: MotionValue<number>;
  from: number;
  outlined: boolean;
  still: boolean;
}

/** Full-width "BOOK A TABLE" whose letters flip in with scroll. */
export function KineticText({
  progress,
  from,
  outlined,
  still,
}: KineticTextProps) {
  const text = BOOK.kinetic.toUpperCase();
  const lastWord = text.lastIndexOf(" ") + 1;
  const chars = text.split("");
  return (
    <div
      aria-hidden
      className="font-poster flex justify-between px-[clamp(0.75rem,3vw,2.5rem)] text-[clamp(3.4rem,15vw,17.5rem)] leading-[0.82]"
    >
      {chars.map((ch, i) => {
        const gold = i >= lastWord;
        return (
          <KineticLetter
            // biome-ignore lint/suspicious/noArrayIndexKey: static letters, keyed by position as in the reference
            key={i}
            ch={ch}
            index={i}
            total={chars.length}
            progress={progress}
            from={from}
            still={still}
            className={
              outlined
                ? ""
                : gold
                  ? "text-gold hover:text-paper"
                  : "text-paper hover:text-gold"
            }
            style={
              outlined
                ? {
                    color: "transparent",
                    WebkitTextStroke: `1.5px ${gold ? "rgb(242 205 109 / 0.55)" : "rgb(243 239 230 / 0.35)"}`,
                  }
                : undefined
            }
          />
        );
      })}
    </div>
  );
}
