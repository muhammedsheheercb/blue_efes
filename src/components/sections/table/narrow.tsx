"use client";

import { type MotionValue, motion, useScroll } from "framer-motion";
import { useRef } from "react";
import { Img } from "@/components/motion/img";
import { MaskLines } from "@/components/motion/mask-lines";
import { TABLE } from "@/content/copy";
import {
  NARROW_CANDLES,
  NARROW_RISE,
  NARROW_SLOTS,
  NARROW_TEA,
  type Pick,
  TABLE_RATIO,
} from "./constants";
import { DroppingPlate } from "./plate";
import { Candle, PlateCounter, TeaGlass } from "./props";
import { useClampedTransform } from "./use-clamped-transform";

interface DishCaptionProps {
  progress: MotionValue<number>;
  index: number;
  total: number;
  pick: Pick;
}

/** Name + price of the plate that just landed, rolling to the next (`e2`). */
function DishCaption({ progress, index, total, pick }: DishCaptionProps) {
  const step = 0.56 / total;
  const landAt = (i: number) =>
    0.22 + step * i + 0.62 * Math.min(0.11, 1.35 * step);
  const start = landAt(index);
  const end = index < total - 1 ? landAt(index + 1) : 0.8 + 0.04;
  const range = [start, start + 0.025, end - 0.01, end + 0.015];
  const opacity = useClampedTransform(progress, range, [0, 1, 1, 0]);
  const y = useClampedTransform(progress, range, ["60%", "0%", "0%", "-60%"]);
  const { dish } = pick;
  return (
    <motion.p
      style={{ opacity, y }}
      className="absolute inset-0 flex flex-col items-end justify-center text-right"
    >
      <span className="font-poster line-clamp-2 block max-w-full text-[clamp(1rem,4.8vw,1.3rem)] leading-[1.02] text-balance">
        {dish.name}
      </span>
      <span className="mt-1 block text-sm font-semibold text-ink/70">
        {dish.available ? dish.priceLabel : "Sold out"}
      </span>
    </motion.p>
  );
}

/** Mobile: portrait table rises into the slab and fills on scroll (`e5`). */
export function NarrowTable({ picks }: { picks: Pick[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });
  const introOpacity = useClampedTransform(
    scrollYProgress,
    [NARROW_RISE[0], NARROW_RISE[0] + 0.1],
    [1, 0],
  );
  const introY = useClampedTransform(
    scrollYProgress,
    [NARROW_RISE[0], NARROW_RISE[0] + 0.12],
    ["0%", "-18%"],
  );
  const stageY = useClampedTransform(scrollYProgress, NARROW_RISE, [
    "52%",
    "0%",
  ]);
  const stageScale = useClampedTransform(
    scrollYProgress,
    NARROW_RISE,
    [0.88, 1],
  );
  const tableTilt = useClampedTransform(scrollYProgress, NARROW_RISE, [28, 0]);
  const footerOpacity = useClampedTransform(
    scrollYProgress,
    [NARROW_RISE[1] - 0.03, NARROW_RISE[1]],
    [0, 1],
  );
  const teaOpacity = useClampedTransform(
    scrollYProgress,
    [0.8 + 0.05, 0.9],
    [0, 1],
  );
  return (
    <section id="table" className="gutter pt-4">
      <div ref={trackRef} className="relative" style={{ height: "380svh" }}>
        <div className="sticky top-3 h-[calc(100svh-1.5rem)]">
          <div className="slab relative h-full overflow-hidden bg-gold text-ink">
            <motion.div
              style={{ opacity: introOpacity, y: introY }}
              className="absolute inset-x-0 top-0 z-30 px-5 pt-8"
            >
              <MaskLines
                lines={[...TABLE.lines]}
                className="font-poster text-[clamp(2.7rem,12.5vw,3.8rem)] leading-[0.9]"
              />
              <p className="mt-4 max-w-sm text-[1.02rem] leading-relaxed text-ink/80">
                {TABLE.body}
              </p>
            </motion.div>
            <motion.div
              style={{ y: stageY, scale: stageScale }}
              className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-4 py-4"
            >
              <div
                className="w-full"
                style={{
                  maxWidth: `calc((100svh - 9.5rem) / ${TABLE_RATIO})`,
                  perspective: "1200px",
                }}
              >
                <motion.div
                  ref={tableRef}
                  style={{
                    rotateX: tableTilt,
                    aspectRatio: "1060 / 1800",
                    transformOrigin: "50% 100%",
                  }}
                  className="relative w-full rounded-[1rem] shadow-[0_50px_60px_-30px_rgba(40,22,4,0.85),0_20px_30px_-18px_rgba(40,22,4,0.6)]"
                >
                  <div className="absolute inset-0 overflow-hidden rounded-[inherit]">
                    <div className="absolute left-1/2 top-1/2 h-[58.9%] w-[169.8%] -translate-x-1/2 -translate-y-1/2 rotate-90">
                      <Img
                        src={TABLE.surface}
                        alt=""
                        sizes="100vw"
                        className="object-cover"
                      />
                    </div>
                    <span className="absolute inset-0 bg-[radial-gradient(ellipse_80%_70%_at_50%_50%,transparent_35%,rgb(10_5_0/0.55)_100%)]" />
                    <span className="absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1px_rgba(255,220,160,0.12),inset_0_-10px_18px_rgba(0,0,0,0.55)]" />
                  </div>
                  {NARROW_CANDLES.map((spot, i) => (
                    <Candle
                      // biome-ignore lint/suspicious/noArrayIndexKey: static spot list
                      key={i}
                      spot={spot}
                      dur={spot.dur}
                      delay={spot.delay}
                      size={5.8}
                    />
                  ))}
                  {NARROW_TEA.map((spot, i) => (
                    <TeaGlass
                      // biome-ignore lint/suspicious/noArrayIndexKey: static spot list
                      key={i}
                      progress={scrollYProgress}
                      index={i}
                      spot={spot}
                      from={0.8}
                      size={9.5}
                    />
                  ))}
                  {picks.map((pick, i) => (
                    <DroppingPlate
                      key={pick.dish.id}
                      progress={scrollYProgress}
                      index={i}
                      total={picks.length}
                      pick={pick}
                      slot={NARROW_SLOTS[i]}
                      tableRef={tableRef}
                      from={0.22}
                      to={0.78}
                      canDrag={false}
                    />
                  ))}
                </motion.div>
              </div>
              {picks.length ? (
                <motion.div
                  style={{ opacity: footerOpacity }}
                  className="flex w-full items-center gap-4"
                  aria-hidden
                >
                  <div className="flex shrink-0 items-end gap-2.5">
                    <PlateCounter
                      progress={scrollYProgress}
                      total={picks.length}
                      from={0.22}
                      to={0.78}
                      className="text-[2.6rem]"
                    />
                    <span className="label max-w-[5.5rem] pb-1 leading-tight text-ink/70 max-[359px]:hidden">
                      {TABLE.counterLabel}
                    </span>
                  </div>
                  <div className="relative h-16 min-w-0 flex-1 overflow-hidden">
                    {picks.map((pick, i) => (
                      <DishCaption
                        key={pick.dish.id}
                        progress={scrollYProgress}
                        index={i}
                        total={picks.length}
                        pick={pick}
                      />
                    ))}
                    <motion.p
                      style={{ opacity: teaOpacity }}
                      className="font-poster absolute inset-0 flex items-center justify-end whitespace-nowrap text-[clamp(1.1rem,5.4vw,1.45rem)] text-navy"
                    >
                      {TABLE.teaLabel}
                    </motion.p>
                  </div>
                </motion.div>
              ) : null}
            </motion.div>
            <ul className="sr-only">
              {picks.map(({ dish }) => (
                <li key={dish.id}>
                  {dish.name}, {dish.available ? dish.priceLabel : "sold out"}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
