"use client";

import { type MotionStyle, type MotionValue, motion } from "framer-motion";
import type { RefObject } from "react";
import { Img } from "@/components/motion/img";
import { Temple } from "@/components/site/temple";
import { type Pick, type PlateSlot, spotStyle } from "./constants";
import { useClampedTransform } from "./use-clamped-transform";

type TableRef = RefObject<HTMLDivElement | null>;

interface PlateProps {
  pick: Pick;
  tableRef: TableRef;
  canDrag: boolean;
  rotate: number | MotionValue<number>;
  shadow?: MotionStyle;
}

/** A draggable plate with a dish photo, lifting on hover and drag (`eF`). */
export function Plate({ pick, tableRef, canDrag, rotate, shadow }: PlateProps) {
  const { dish } = pick;
  const soldOut = !dish.available;
  return (
    <motion.div
      drag={canDrag}
      dragConstraints={tableRef}
      dragElastic={0.16}
      dragMomentum={false}
      initial="rest"
      whileHover={canDrag ? "hover" : undefined}
      whileDrag="lift"
      variants={{
        rest: { scale: 1 },
        hover: { scale: 1.06 },
        lift: { scale: 1.16, zIndex: 40 },
      }}
      transition={{ type: "spring", stiffness: 260, damping: 18 }}
      className={`relative size-full ${canDrag ? "cursor-grab active:cursor-grabbing" : ""}`}
    >
      <motion.span
        aria-hidden
        style={shadow ?? { x: 5, y: 9, opacity: 0.62 }}
        className="absolute inset-0"
      >
        <motion.span
          variants={{
            rest: { x: 0, y: 0, scale: 1, opacity: 1 },
            hover: { x: 6, y: 9, scale: 1.04, opacity: 0.8 },
            lift: { x: 20, y: 28, scale: 1.1, opacity: 0.55 },
          }}
          className="absolute inset-[2%] rounded-full bg-black blur-[14px]"
        />
      </motion.span>
      <motion.div style={{ rotate }} className="relative size-full">
        <motion.div
          variants={{
            rest: { rotate: 0 },
            hover: { rotate: 12 },
            lift: { rotate: -9 },
          }}
          transition={{ type: "spring", stiffness: 200, damping: 16 }}
          className={`relative size-full rounded-full ${soldOut ? "opacity-60 grayscale" : ""}`}
          style={{
            background:
              "radial-gradient(circle at 34% 28%, #fffefa 0%, #f3ecdd 42%, #d8cfbb 78%, #b9ae97 100%)",
            boxShadow:
              "inset 0 0 0 1px rgb(255 255 255 / 0.75), inset 0 -5px 9px rgb(60 40 10 / 0.22), inset 0 3px 5px rgb(255 255 255 / 0.9)",
          }}
        >
          <span className="absolute inset-[7%] rounded-full border border-gold-deep/70" />
          <span className="absolute inset-[13%] overflow-hidden rounded-full bg-navy-deep shadow-[inset_0_5px_10px_rgba(0,0,0,0.55),0_0_0_1px_rgba(120,100,70,0.35)]">
            {dish.photo ? (
              <Img
                src={dish.photo}
                alt={dish.name}
                sizes="220px"
                className="pointer-events-none scale-110 object-cover"
              />
            ) : (
              <span className="flex size-full items-center justify-center text-gold">
                <Temple className="h-[30%]" />
              </span>
            )}
            <span className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_8px_14px_rgba(0,0,0,0.5)]" />
          </span>
          <span className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(ellipse_60%_38%_at_32%_20%,rgb(255_255_255/0.55),transparent_70%)]" />
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

interface DroppingPlateProps {
  progress: MotionValue<number>;
  index: number;
  total: number;
  pick: Pick;
  slot: PlateSlot;
  tableRef: TableRef;
  from?: number;
  to?: number;
  canDrag?: boolean;
}

/** A plate that drops onto its slot as scroll progress passes its window (`eW`). */
export function DroppingPlate({
  progress,
  index,
  total,
  pick,
  slot,
  tableRef,
  from = 0.06,
  to = 0.76,
  canDrag = true,
}: DroppingPlateProps) {
  const step = (to - from) / total;
  const start = from + step * index;
  const span = Math.min(0.11, 1.35 * step);
  const land = [start, start + 0.62 * span, start + 0.82 * span, start + span];
  const opacity = useClampedTransform(progress, [start, start + 0.03], [0, 1]);
  const scale = useClampedTransform(progress, land, [2.1, 0.955, 1.02, 1]);
  const rotate = useClampedTransform(progress, land, [
    slot.r - 64,
    slot.r + 7,
    slot.r - 2,
    slot.r,
  ]);
  const y = useClampedTransform(
    progress,
    [start, start + 0.62 * span],
    [-130, 0],
  );
  const shadow = {
    x: useClampedTransform(progress, [start, start + 0.62 * span], [70, 5]),
    y: useClampedTransform(progress, [start, start + 0.62 * span], [96, 9]),
    opacity: useClampedTransform(
      progress,
      [start, start + 0.62 * span],
      [0.12, 0.62],
    ),
  };
  return (
    <motion.div
      className="absolute"
      style={{
        ...spotStyle(slot, slot.d),
        opacity,
        scale,
        y,
        zIndex: 20 + index,
      }}
    >
      <Plate
        pick={pick}
        tableRef={tableRef}
        canDrag={canDrag}
        rotate={rotate}
        shadow={shadow}
      />
    </motion.div>
  );
}

interface StillPlateProps {
  index: number;
  pick: Pick;
  slot: PlateSlot;
  tableRef: TableRef;
  still: boolean;
}

/** Reduced-motion plate: springs in once when in view (`eD`). */
export function StillPlate({
  index,
  pick,
  slot,
  tableRef,
  still,
}: StillPlateProps) {
  return (
    <motion.div
      className="absolute"
      style={{ ...spotStyle(slot, slot.d), zIndex: 20 + index }}
      initial={!still && { opacity: 0, scale: 2, y: -70 }}
      whileInView={{ opacity: 1, scale: 1, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{
        type: "spring",
        stiffness: 130,
        damping: 13,
        delay: 0.1 * index,
      }}
    >
      <Plate pick={pick} tableRef={tableRef} canDrag={false} rotate={slot.r} />
    </motion.div>
  );
}
