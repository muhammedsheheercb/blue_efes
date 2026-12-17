"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

export const EASE = [0.16, 1, 0.3, 1] as const;

export const DOORS = ["book", "order", "visit"] as const;
export type Door = (typeof DOORS)[number];

interface RiseProps {
  children: ReactNode;
  delay?: number;
  still: boolean;
}

/** Content entrance used inside an open door. */
export function Rise({ children, delay = 0, still }: RiseProps) {
  return (
    <motion.div
      initial={!still && { opacity: 0, y: 22, filter: "blur(6px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 0.6, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

type Tone = "dark" | "light";

export function Row({ children, tone }: { children: ReactNode; tone: Tone }) {
  return (
    <div
      className={`border-t py-3 text-[0.95rem] leading-relaxed ${tone === "dark" ? "border-paper/20" : "border-ink/20"}`}
    >
      {children}
    </div>
  );
}

interface DoorFrameProps {
  open: boolean;
  tone: Tone;
  numeral: string;
  title: string;
  wide?: boolean;
  full?: boolean;
  still: boolean;
  children: ReactNode;
}

/** Numeral, plus either the open content block or the vertical shut title. */
export function DoorFrame({
  open,
  tone,
  numeral,
  title,
  wide = false,
  full = false,
  still,
  children,
}: DoorFrameProps) {
  const text = tone === "dark" ? "text-paper" : "text-ink";
  return (
    <>
      <span
        className={`label absolute left-6 top-6 ${tone === "dark" ? "text-gold" : "text-ink/70"}`}
      >
        {numeral}
      </span>
      {open ? (
        <div
          key="open"
          className={`absolute bottom-0 left-0 p-6 sm:p-9 ${text} ${full ? "w-full" : wide ? "w-[min(100%,40rem)]" : "w-[min(100%,30rem)]"}`}
        >
          <Rise delay={0.1} still={still}>
            <h3 className="font-poster t-big mb-3">{title}</h3>
          </Rise>
          {children}
        </div>
      ) : (
        <motion.div
          key="shut"
          initial={!still && { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="absolute inset-x-0 bottom-7 flex justify-center"
        >
          <p
            className={`font-poster whitespace-nowrap text-[clamp(1.8rem,2.6vw,2.6rem)] ${text}`}
            style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
          >
            {title}
          </p>
        </motion.div>
      )}
    </>
  );
}
