"use client";

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { type CSSProperties, useEffect, useRef } from "react";
import { MaskLines } from "@/components/motion/mask-lines";
import { Reveal } from "@/components/motion/reveal";
import { SwipeBar } from "@/components/motion/swipe-bar";
import { SiteLink } from "@/components/site/site-link";
import { COALS } from "@/content/copy";
import type { RailDish } from "@/data/site";
import { useIsWide } from "@/hooks/use-is-wide";
import { DishCard } from "./coals/dish-card";
import { CoalsHeat } from "./coals/embers";
import { Skewer } from "./coals/skewer";

export function Coals({ rail }: { rail: RailDish[] }) {
  const reduced = useReducedMotion() ?? false;
  const wide = useIsWide();
  const sectionRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const maxDrag = useRef(0);
  const dragX = useMotionValue(0);
  const dragProgress = useTransform(dragX, (v) =>
    maxDrag.current > 0 ? Math.min(1, Math.max(0, -v / maxDrag.current)) : 0,
  );
  const draggable = wide && !reduced;

  // biome-ignore lint/correctness/useExhaustiveDependencies: re-measure when dish count / mode changes (as in reference)
  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;
    const measure = () => {
      maxDrag.current = Math.max(0, track.scrollWidth - viewport.clientWidth);
      if (-dragX.get() > maxDrag.current) dragX.set(-maxDrag.current);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(viewport);
    ro.observe(track);
    return () => ro.disconnect();
  }, [dragX, rail.length, draggable]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const drift = useTransform(scrollYProgress, [0, 1], [90, -140]);

  return (
    <section
      ref={sectionRef}
      id="coals"
      className="gutter overflow-x-clip pt-4"
    >
      <div
        className="slab relative overflow-hidden bg-navy text-paper"
        style={
          {
            "--pad": "clamp(1.5rem, 5vw, 4rem)",
            padding: "var(--pad)",
          } as CSSProperties
        }
      >
        <CoalsHeat />
        <div className="relative grid gap-y-8 lg:grid-cols-12 lg:items-end lg:gap-x-10">
          <div className="lg:col-span-8">
            <p className="eyebrow mb-5 flex items-center gap-3 text-gold">
              <span className="relative flex size-2">
                <span className="absolute inset-0 animate-ping rounded-full bg-ember opacity-70" />
                <span className="relative size-2 rounded-full bg-ember" />
              </span>
              {COALS.eyebrow}
            </p>
            <MaskLines
              className="font-poster t-giant"
              lines={COALS.lines.map((line, i) =>
                i === COALS.lines.length - 1 ? (
                  // biome-ignore lint/suspicious/noArrayIndexKey: static line list (reference keys by index)
                  <span key={i} className="text-ember">
                    {line}
                  </span>
                ) : (
                  line
                ),
              )}
            />
          </div>
          <Reveal className="lg:col-span-4 lg:pb-3" delay={0.15}>
            <p className="max-w-md text-lg leading-relaxed text-paper/80">
              {COALS.body}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              {rail.length ? (
                <span className="inline-flex min-h-10 items-center gap-2 rounded-full border border-paper/20 px-4 text-sm text-paper/85">
                  <span className="font-semibold text-gold">
                    {String(rail.length).padStart(2, "0")}
                  </span>{" "}
                  {COALS.countLabel}
                </span>
              ) : null}
              <SiteLink href="/menu" className="pill pill-gold">
                {COALS.cta} <span aria-hidden>→</span>
              </SiteLink>
            </div>
          </Reveal>
        </div>
        {rail.length ? (
          <div className="relative mt-12 sm:mt-16">
            <div
              ref={viewportRef}
              className={`relative ${draggable ? "" : "no-scrollbar snap-x snap-mandatory overflow-x-auto"}`}
              style={{
                marginRight: "calc(var(--pad) * -1)",
                marginLeft: draggable ? undefined : "calc(var(--pad) * -1)",
                paddingLeft: draggable ? undefined : "var(--pad)",
              }}
            >
              <motion.div
                style={draggable ? { x: drift } : undefined}
                className="relative w-max"
              >
                <Skewer />
                <motion.ul
                  ref={trackRef}
                  drag={draggable && "x"}
                  dragConstraints={viewportRef}
                  dragElastic={0.06}
                  dragTransition={{ power: 0.3, timeConstant: 260 }}
                  style={draggable ? { x: dragX } : undefined}
                  className={`relative flex w-max gap-5 py-6 pr-[var(--pad)] sm:gap-7 ${draggable ? "cursor-grab active:cursor-grabbing" : ""}`}
                >
                  {rail.map((dish, i) => (
                    <DishCard
                      key={dish.id}
                      dish={dish}
                      index={i}
                      still={reduced}
                      flow={draggable || reduced ? null : viewportRef}
                    />
                  ))}
                </motion.ul>
              </motion.div>
            </div>
            {draggable || reduced ? null : (
              <SwipeBar container={viewportRef} hint={COALS.swipeHint} />
            )}
            {draggable ? (
              <div className="relative mt-6 flex items-center gap-5">
                <div className="relative h-px flex-1 bg-paper/15">
                  <motion.span
                    style={{ scaleX: dragProgress }}
                    className="absolute inset-0 origin-left bg-gold"
                  />
                </div>
                <p className="label flex items-center gap-2 text-paper/70">
                  {COALS.dragHint}{" "}
                  <span aria-hidden className="nudge-x text-gold">
                    →
                  </span>
                </p>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
