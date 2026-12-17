"use client";

import { type MotionValue, motion, useMotionValue } from "framer-motion";
import type { CSSProperties } from "react";
import { Img } from "@/components/motion/img";
import { TABLE } from "@/content/copy";
import {
  CANDLE_SPOTS,
  CUTLERY_SPOTS,
  type Pick,
  type Spot,
  spotStyle,
  TEA_SPOTS,
  type WideSlot,
} from "./constants";
import { useClampedTransform } from "./use-clamped-transform";

interface MenuCardProps {
  progress: MotionValue<number>;
  index: number;
  total: number;
  pick: Pick;
  slot: WideSlot;
}

/** Folded name card that flips up beside each plate once it lands (`eH`). */
export function MenuCard({
  progress,
  index,
  total,
  pick,
  slot,
}: MenuCardProps) {
  const { dish } = pick;
  const step = 0.7 / total;
  const at = 0.06 + step * index + Math.min(0.11, 1.35 * step);
  const opacity = useClampedTransform(
    progress,
    [at - 0.015, at + 0.02],
    [0, 1],
  );
  const rotateX = useClampedTransform(
    progress,
    [at - 0.015, at + 0.05],
    [index < 3 ? 78 : -78, 0],
  );
  return (
    <motion.div
      className="group absolute z-10 w-[17%] -translate-x-1/2 -translate-y-1/2"
      style={{
        left: `${slot.card.x}%`,
        top: `${slot.card.y}%`,
        opacity,
        rotateX,
        rotate: slot.card.r,
        transformPerspective: 500,
        transformOrigin: index < 3 ? "50% 0%" : "50% 100%",
      }}
    >
      <div
        className="rounded-[0.35rem] border-t-2 border-gold-deep px-2 py-1.5 text-center shadow-[0_6px_10px_-3px_rgba(0,0,0,0.7)]"
        style={{
          background: "linear-gradient(180deg, #fbf6ea 0%, #f1e9d6 100%)",
        }}
      >
        <p className="font-poster truncate text-[clamp(0.62rem,0.95vw,0.95rem)] leading-none tracking-[0.04em] text-ink">
          {dish.name}
        </p>
        <p className="mt-1 text-[clamp(0.55rem,0.72vw,0.72rem)] font-semibold leading-none text-gold-deep">
          {dish.available ? dish.priceLabel : "Sold out"}
        </p>
        {dish.note ? (
          <p className="max-h-0 overflow-hidden text-[0.66rem] leading-snug text-mist opacity-0 transition-all duration-500 group-hover:mt-1.5 group-hover:max-h-20 group-hover:opacity-100">
            {dish.note}
          </p>
        ) : null}
      </div>
    </motion.div>
  );
}

interface TeaGlassProps {
  progress: MotionValue<number> | null;
  index: number;
  spot: Spot;
  from?: number;
  size?: number;
}

/** Tulip tea glass on a saucer that pops in at the end of scroll (`eU`). */
export function TeaGlass({
  progress,
  index,
  spot,
  from = 0.8,
  size = 5.6,
}: TeaGlassProps) {
  const start = from + 0.035 * index;
  const settled = useMotionValue(1);
  const source = progress ?? settled;
  const opacity = useClampedTransform(source, [start, start + 0.025], [0, 1]);
  const scale = useClampedTransform(
    source,
    [start, start + 0.05, start + 0.065, start + 0.08],
    [2.3, 0.94, 1.03, 1],
  );
  return (
    <motion.span
      aria-hidden
      className="absolute z-10"
      style={{ ...spotStyle(spot, size), opacity, scale }}
    >
      <span className="absolute inset-0 translate-x-[6%] translate-y-[10%] rounded-full bg-black/70 blur-[5px]" />
      <span
        className="absolute inset-0 rounded-full"
        style={{
          background:
            "radial-gradient(circle at 35% 30%, #ffffff 0%, #f1ece2 60%, #cfc6b4 100%)",
          boxShadow:
            "inset 0 0 0 1px rgb(255 255 255 / 0.8), inset 0 0 0 3px rgb(164 43 38 / 0.85), inset 0 0 0 4px rgb(201 154 46 / 0.9), inset 0 -2px 4px rgb(0 0 0 / 0.2)",
        }}
      />
      <span className="absolute inset-[24%] rounded-full border border-white/80 bg-white/25 shadow-[0_1px_3px_rgba(0,0,0,0.45)]">
        <span
          className="absolute inset-[9%] rounded-full"
          style={{
            background:
              "radial-gradient(circle at 38% 32%, #f0a154 0%, #b8501a 45%, #6e2509 100%)",
          }}
        />
        <span className="absolute left-[22%] top-[18%] h-[22%] w-[34%] -rotate-[28deg] rounded-full bg-white/55 blur-[1px]" />
      </span>
      <span className="absolute bottom-[8%] right-[14%] size-[16%] rotate-[18deg] rounded-[1px] bg-white shadow-[0_1px_1px_rgba(0,0,0,0.4)]" />
    </motion.span>
  );
}

interface CandleProps {
  spot: Spot;
  dur: number;
  delay: number;
  size?: number;
}

/** Brass tealight with a flickering glow (`eY`). */
export function Candle({ spot, dur, delay, size = 3.4 }: CandleProps) {
  const flicker = {
    "--dur": `${dur}s`,
    "--delay": `${delay}s`,
  } as CSSProperties;
  return (
    <span aria-hidden className="absolute z-10" style={spotStyle(spot, size)}>
      <span
        className="candle-flicker pointer-events-none absolute left-1/2 top-1/2 size-[900%] -translate-x-1/2 -translate-y-1/2 rounded-full mix-blend-screen"
        style={{
          ...flicker,
          background:
            "radial-gradient(circle, rgb(255 186 96 / 0.5) 0%, rgb(255 140 50 / 0.2) 36%, transparent 68%)",
        }}
      />
      <span className="absolute inset-0 translate-x-[8%] translate-y-[12%] rounded-full bg-black/70 blur-[4px]" />
      <span
        className="absolute inset-0 rounded-full"
        style={{
          background:
            "conic-gradient(from 210deg, #8a6418, #f4d98c, #b78a2a, #f7e2a3, #8a6418)",
        }}
      />
      <span
        className="absolute inset-[16%] rounded-full"
        style={{
          background:
            "radial-gradient(circle at 45% 40%, #fff6dc 0%, #f1dca6 55%, #d8b566 100%)",
        }}
      />
      <span
        className="candle-flicker absolute inset-[34%] rounded-full bg-[#fff3c4] shadow-[0_0_10px_4px_rgba(255,190,90,0.95)]"
        style={flicker}
      />
    </span>
  );
}

/** Cutlery, candles and tea glasses for the wide table (`eZ`). */
export function TableDressing({
  progress,
}: {
  progress: MotionValue<number> | null;
}) {
  return (
    <>
      {CUTLERY_SPOTS.map((spot, i) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: static spot list
          key={i}
          aria-hidden
          className="absolute"
          style={{ ...spotStyle(spot, 6.4, 841 / 417), rotate: `${spot.r}deg` }}
        >
          <span className="absolute inset-0 translate-x-[5%] translate-y-[3%] rounded-[6%] bg-black/70 blur-[6px]" />
          <Img
            src={TABLE.cutlery}
            alt=""
            sizes="90px"
            className="object-contain"
          />
        </span>
      ))}
      {CANDLE_SPOTS.map((spot, i) => (
        <Candle
          // biome-ignore lint/suspicious/noArrayIndexKey: static spot list
          key={i}
          spot={spot}
          dur={spot.dur}
          delay={spot.delay}
        />
      ))}
      {TEA_SPOTS.map((spot, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static spot list
        <TeaGlass key={i} progress={progress} index={i} spot={spot} />
      ))}
    </>
  );
}

interface PlateCounterProps {
  progress: MotionValue<number>;
  total: number;
  from?: number;
  to?: number;
  className?: string;
}

/** Odometer "00..NN" counting plates as they land (`eV`). */
export function PlateCounter({
  progress,
  total,
  from = 0.06,
  to = 0.76,
  className = "text-[clamp(3rem,5vw,5rem)]",
}: PlateCounterProps) {
  const step = (to - from) / total;
  const rows = total + 1;
  const input = [0];
  const output = ["0%"];
  for (let i = 0; i < total; i++) {
    const at = from + step * i + 0.62 * Math.min(0.11, 1.35 * step);
    input.push(at, at + 0.035);
    output.push(`${-(100 / rows) * i}%`, `${-(100 / rows) * (i + 1)}%`);
  }
  const y = useClampedTransform(progress, input, output);
  return (
    <span
      className={`font-poster relative block h-[1em] overflow-hidden leading-none ${className}`}
    >
      <motion.span style={{ y }} className="block">
        {Array.from({ length: rows }, (_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: odometer digits are positional
          <span key={i} className="block h-[1em]">
            {String(i).padStart(2, "0")}
          </span>
        ))}
      </motion.span>
    </span>
  );
}
