"use client";

import { type MotionValue, motion, useTransform } from "framer-motion";
import { useId } from "react";
import { Temple } from "@/components/site/temple";

interface StampProps {
  text: string;
  progress: MotionValue<number>;
  still: boolean;
}

/** Round rubber "RESERVED" stamp with its text running round a circle. */
export function Stamp({ text, progress, still }: StampProps) {
  const pathId = useId();
  const rotate = useTransform(progress, [0, 1], [-60, 120]);
  return (
    <motion.div
      aria-hidden
      className="relative size-full text-gold"
      animate={still ? undefined : { rotate: 360 }}
      transition={{ duration: 28, ease: "linear", repeat: Infinity }}
    >
      <motion.svg
        viewBox="0 0 200 200"
        className="size-full drop-shadow-[0_10px_16px_rgba(12,23,48,0.45)]"
        style={still ? undefined : { rotate }}
      >
        <defs>
          <path
            id={pathId}
            d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0"
          />
        </defs>
        <circle
          cx="100"
          cy="100"
          r="97"
          fill="var(--color-ink)"
          stroke="currentColor"
          strokeWidth="2"
        />
        <circle
          cx="100"
          cy="100"
          r="62"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.5"
          strokeWidth="1.5"
          strokeDasharray="3 5"
        />
        <text
          fill="currentColor"
          fontSize="21"
          fontWeight="900"
          style={{ fontFamily: "var(--font-poster)", letterSpacing: "0.14em" }}
        >
          <textPath href={`#${pathId}`} textLength="496" lengthAdjust="spacing">
            {text}
          </textPath>
        </text>
      </motion.svg>
      <motion.span
        className="absolute inset-0 flex items-center justify-center"
        animate={still ? undefined : { rotate: -360 }}
        transition={{ duration: 28, ease: "linear", repeat: Infinity }}
      >
        <Temple className="h-[24%]" />
      </motion.span>
    </motion.div>
  );
}
