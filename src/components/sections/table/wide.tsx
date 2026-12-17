"use client";

import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { useRef } from "react";
import { MaskLines } from "@/components/motion/mask-lines";
import { TABLE } from "@/content/copy";
import { type Pick, TABLE_SLOTS } from "./constants";
import { DroppingPlate } from "./plate";
import { MenuCard, PlateCounter, TableDressing } from "./props";
import { Tabletop } from "./tabletop";
import { useClampedTransform } from "./use-clamped-transform";

/** Desktop: sticky gold slab, plates drop onto a tilting table on scroll (`eq`). */
export function WideTable({ picks }: { picks: Pick[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });
  const pointerX = useSpring(useMotionValue(0), {
    stiffness: 90,
    damping: 18,
  });
  const pointerY = useSpring(useMotionValue(0), {
    stiffness: 90,
    damping: 18,
  });
  const rotateY = useTransform(pointerX, [-0.5, 0.5], [-4, 4]);
  const rotateX = useTransform(pointerY, [-0.5, 0.5], [3, -3]);
  const depth = {
    surface: {
      x: useTransform(pointerX, [-0.5, 0.5], [6, -6]),
      y: useTransform(pointerY, [-0.5, 0.5], [4, -4]),
    },
    props: {
      x: useTransform(pointerX, [-0.5, 0.5], [-7, 7]),
      y: useTransform(pointerY, [-0.5, 0.5], [-5, 5]),
    },
    plates: {
      x: useTransform(pointerX, [-0.5, 0.5], [-16, 16]),
      y: useTransform(pointerY, [-0.5, 0.5], [-11, 11]),
    },
  };
  const teaOpacity = useClampedTransform(
    scrollYProgress,
    [0.8 + 0.05, 0.91],
    [0, 1],
  );
  return (
    <section id="table" className="gutter pt-4">
      <div ref={trackRef} className="relative" style={{ height: "320vh" }}>
        <div className="sticky top-4 h-[calc(100vh-2rem)]">
          <div
            onPointerMove={(event) => {
              if (event.pointerType !== "mouse") return;
              const rect = event.currentTarget.getBoundingClientRect();
              pointerX.set((event.clientX - rect.left) / rect.width - 0.5);
              pointerY.set((event.clientY - rect.top) / rect.height - 0.5);
            }}
            onPointerLeave={() => {
              pointerX.set(0);
              pointerY.set(0);
            }}
            className="slab relative grid h-full grid-cols-12 items-center gap-x-8 overflow-hidden bg-gold px-[clamp(2rem,4vw,3.5rem)] text-ink"
          >
            <div className="col-span-4">
              <MaskLines
                lines={[...TABLE.lines]}
                className="font-poster text-[clamp(3rem,6vw,6.25rem)]"
              />
              <p className="mt-6 max-w-sm text-lg leading-relaxed text-ink/80">
                {TABLE.body}
              </p>
              {picks.length ? (
                <div className="mt-8 flex items-end gap-4">
                  <PlateCounter
                    progress={scrollYProgress}
                    total={picks.length}
                  />
                  <p className="label pb-2 text-ink/70">{TABLE.counterLabel}</p>
                </div>
              ) : null}
              <div className="mt-5 flex flex-wrap items-center gap-3">
                {picks.length ? (
                  <span className="inline-flex min-h-10 items-center gap-2 rounded-full border border-ink/25 px-4 text-sm text-ink/80">
                    <span aria-hidden>✋</span> {TABLE.hint}
                  </span>
                ) : null}
                <motion.span
                  style={{ opacity: teaOpacity }}
                  className="font-poster text-[1.6rem] text-navy"
                >
                  {TABLE.teaLabel}
                </motion.span>
              </div>
            </div>
            <div className="col-span-8">
              <Tabletop
                tableRef={tableRef}
                tilt={{ rotateX, rotateY }}
                depth={depth}
                props={
                  <>
                    <TableDressing progress={scrollYProgress} />
                    {picks.map((pick, i) => (
                      <MenuCard
                        key={pick.dish.id}
                        progress={scrollYProgress}
                        index={i}
                        total={picks.length}
                        pick={pick}
                        slot={TABLE_SLOTS[i]}
                      />
                    ))}
                  </>
                }
                plates={picks.map((pick, i) => (
                  <DroppingPlate
                    key={pick.dish.id}
                    progress={scrollYProgress}
                    index={i}
                    total={picks.length}
                    pick={pick}
                    slot={TABLE_SLOTS[i]}
                    tableRef={tableRef}
                  />
                ))}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
