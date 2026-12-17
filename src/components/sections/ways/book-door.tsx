"use client";

import { type MotionProps, motion } from "framer-motion";
import type { CSSProperties } from "react";
import { Img } from "@/components/motion/img";
import { OpenBadge } from "@/components/site/open-badge";
import { SiteLink } from "@/components/site/site-link";
import { WAYS } from "@/content/copy";
import type { SiteData } from "@/data/site";
import { DayPicker } from "./day-picker";
import { Plate } from "./plate";
import { DoorFrame, Rise } from "./shared";

interface DropFrom {
  x?: number;
  y?: number;
  rotate?: number;
  scale?: number;
}

interface DoorProps {
  data: SiteData;
  open: boolean;
  still: boolean;
}

/** Door 01: a tabletop that sets itself (plate, cutlery, candle, Reserved card). */
export function BookDoor({ data, open, still }: DoorProps) {
  const copy = WAYS.doors.book;
  const drop = (delay: number, from: DropFrom): MotionProps =>
    still
      ? { initial: false }
      : {
          initial: {
            opacity: 0,
            x: from.x ?? 0,
            y: from.y ?? 0,
            rotate: from.rotate ?? 0,
            scale: from.scale ?? 1,
          },
          animate: { opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 },
          transition: { type: "spring", stiffness: 130, damping: 15, delay },
        };

  return (
    <>
      <motion.div
        className="absolute inset-0"
        animate={{ scale: open ? 1.12 : 1.02 }}
        transition={{ duration: 6, ease: "easeOut" }}
      >
        <Img
          src={copy.image}
          alt=""
          sizes="(min-width:1024px) 60vw, 95vw"
          className="object-cover"
        />
      </motion.div>
      <span className="absolute inset-0 bg-linear-to-t from-ink via-ink/60 to-ink/20" />
      <span className="absolute inset-0 bg-linear-to-r from-ink/70 via-transparent to-transparent" />
      {open ? (
        <div
          aria-hidden
          className="absolute right-[5%] top-[7%] aspect-square w-[min(44%,22rem)] sm:top-1/2 sm:-translate-y-[58%]"
        >
          <span
            className="candle-flicker pointer-events-none absolute -left-[30%] -top-[30%] size-[160%] rounded-full mix-blend-screen"
            style={{
              background:
                "radial-gradient(circle, rgb(255 186 96 / 0.42) 0%, rgb(255 140 50 / 0.14) 38%, transparent 66%)",
            }}
          />
          <motion.div
            {...drop(0.15, { y: -90, rotate: -50, scale: 1.7 })}
            className="absolute left-[4%] top-[12%] w-[70%]"
          >
            <span className="absolute inset-[3%] translate-x-[5%] translate-y-[9%] rounded-full bg-black/80 blur-[16px]" />
            <Plate photo={null} name="" className="w-full text-[0.9rem]" />
          </motion.div>
          <motion.div
            {...drop(0.3, { x: 90, rotate: 14 })}
            className="absolute right-0 top-[6%] w-[21%] rotate-[5deg]"
          >
            <span className="absolute inset-0 translate-x-[6%] translate-y-[3%] rounded-md bg-black/70 blur-[8px]" />
            <div className="relative aspect-[417/841]">
              <Img
                src={copy.cutlery}
                alt=""
                sizes="90px"
                className="object-contain"
              />
            </div>
          </motion.div>
          <motion.span
            {...drop(0.42, { scale: 0.2 })}
            className="absolute left-0 top-0 block w-[11%]"
          >
            <span className="relative block aspect-square">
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
                style={{ "--dur": "2.3s" } as CSSProperties}
              />
            </span>
          </motion.span>
          <motion.div
            {...(still
              ? { initial: false }
              : {
                  initial: { opacity: 0, y: -40, rotate: -22, rotateX: 75 },
                  animate: { opacity: 1, y: 0, rotate: -7, rotateX: 0 },
                  transition: {
                    type: "spring",
                    stiffness: 140,
                    damping: 13,
                    delay: 0.55,
                  },
                })}
            style={{
              transformPerspective: 600,
              background: "linear-gradient(180deg, #fbf6ea 0%, #efe6d2 100%)",
            }}
            className="absolute bottom-[10%] left-[-4%] rounded-md border-t-2 border-gold-deep px-5 py-2.5 text-ink shadow-[0_16px_24px_-10px_rgba(0,0,0,0.85)]"
          >
            <p className="font-poster text-[clamp(1.1rem,1.7vw,1.6rem)] tracking-[0.06em]">
              {copy.card}
            </p>
          </motion.div>
        </div>
      ) : null}
      <DoorFrame
        open={open}
        tone="dark"
        numeral="01"
        title={copy.k}
        still={still}
      >
        <Rise delay={0.18} still={still}>
          <p className="max-w-sm text-lg leading-relaxed text-paper/80">
            {copy.d}
          </p>
        </Rise>
        <Rise delay={0.24} still={still}>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {data.restaurant ? (
              <OpenBadge restaurant={data.restaurant} />
            ) : null}
            {data.hours ? (
              <span className="text-sm text-paper/70">{data.hours.line}</span>
            ) : null}
          </div>
        </Rise>
        <div className="mt-5">
          <DayPicker data={data} still={still} />
        </div>
        <Rise delay={0.5} still={still}>
          <SiteLink href="#book" className="pill pill-gold mt-6">
            {copy.cta} <span aria-hidden>→</span>
          </SiteLink>
        </Rise>
      </DoorFrame>
    </>
  );
}
