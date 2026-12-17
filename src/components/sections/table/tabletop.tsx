"use client";

import { type MotionStyle, motion } from "framer-motion";
import type { ReactNode, RefObject } from "react";
import { Img } from "@/components/motion/img";
import { TABLE } from "@/content/copy";

interface TabletopProps {
  tableRef: RefObject<HTMLDivElement | null>;
  tilt?: MotionStyle;
  depth?: { surface: MotionStyle; props: MotionStyle; plates: MotionStyle };
  props: ReactNode;
  plates: ReactNode;
}

/** Wood tabletop with parallax layers for surface, props and plates (`eX`). */
export function Tabletop({
  tableRef,
  tilt,
  depth,
  props,
  plates,
}: TabletopProps) {
  return (
    <div style={{ perspective: "1600px" }} className="w-full">
      <motion.div
        ref={tableRef}
        style={tilt ? { ...tilt, transformStyle: "preserve-3d" } : undefined}
        className="relative aspect-[1800/1060] w-full rounded-[0.9rem] shadow-[0_70px_90px_-45px_rgba(40,22,4,0.85),0_30px_40px_-25px_rgba(40,22,4,0.6)] sm:rounded-[1.25rem]"
      >
        <div className="absolute inset-0 overflow-hidden rounded-[inherit]">
          <motion.div style={depth?.surface} className="absolute -inset-[2%]">
            <Img
              src={TABLE.surface}
              alt=""
              sizes="(min-width:1024px) 60vw, 95vw"
              className="object-cover"
            />
          </motion.div>
          <span className="absolute inset-0 bg-[radial-gradient(ellipse_75%_70%_at_50%_50%,transparent_35%,rgb(10_5_0/0.55)_100%)]" />
          <span className="absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1px_rgba(255,220,160,0.12),inset_0_-10px_18px_rgba(0,0,0,0.55),inset_0_2px_3px_rgba(255,220,170,0.18)]" />
        </div>
        <motion.div style={depth?.props} className="absolute inset-0">
          {props}
        </motion.div>
        <motion.div style={depth?.plates} className="absolute inset-0">
          {plates}
        </motion.div>
      </motion.div>
    </div>
  );
}
