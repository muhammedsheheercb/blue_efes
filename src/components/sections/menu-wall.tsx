"use client";

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { useRef, useState } from "react";
import { Counter } from "@/components/motion/counter";
import { Img } from "@/components/motion/img";
import { Marquee } from "@/components/motion/marquee";
import { SiteLink } from "@/components/site/site-link";
import { Temple } from "@/components/site/temple";
import { WALL } from "@/content/copy";
import type { GroupSummary, SiteData } from "@/data/site";
import { scrollPower } from "@/lib/velocity";

const EASE = [0.16, 1, 0.3, 1] as const;

const dishCount = (n: number) => `${n} ${n === 1 ? WALL.dish : WALL.dishes}`;

export function MenuWall({ data }: { data: SiteData }) {
  const reduced = useReducedMotion() ?? false;
  const sectionRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState<GroupSummary | null>(null);

  const skew = useSpring(useTransform(scrollPower, [-1, 1], [9, -9]), {
    stiffness: 140,
    damping: 18,
    mass: 0.6,
  });
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const followX = useSpring(pointerX, {
    stiffness: 170,
    damping: 20,
    mass: 0.5,
  });
  const followY = useSpring(pointerY, {
    stiffness: 170,
    damping: 20,
    mass: 0.5,
  });
  const lag = useTransform(() => pointerX.get() - followX.get());
  const tilt = useTransform(lag, [-160, 160], [-14, 14], { clamp: true });

  if (data.groups.length === 0) return null;

  return (
    <section
      ref={sectionRef}
      aria-label={WALL.label}
      onPointerMove={(event) => {
        if (event.pointerType !== "mouse") return;
        const rect = sectionRef.current?.getBoundingClientRect();
        if (rect) {
          pointerX.set(event.clientX - rect.left);
          pointerY.set(event.clientY - rect.top);
        }
      }}
      onPointerLeave={() => setActive(null)}
      className="relative overflow-clip bg-ink pt-10 text-paper md:pt-14"
    >
      <div className="gutter mx-auto flex max-w-[100rem] items-center gap-4">
        <span className="relative flex size-2 shrink-0">
          <span className="absolute inset-0 animate-ping rounded-full bg-gold opacity-60" />
          <span className="relative size-2 rounded-full bg-gold" />
        </span>
        <p className="eyebrow shrink-0 text-gold">{WALL.label}</p>
        <motion.span
          aria-hidden
          initial={!reduced && { scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, margin: "-10% 0px" }}
          transition={{ duration: 1.4, ease: EASE }}
          className="h-px flex-1 origin-left bg-linear-to-r from-gold/60 to-paper/10"
        />
        <p className="label shrink-0 text-paper/60">
          <Counter to={data.stats.sections} className="text-paper" />{" "}
          {WALL.sections}
          <span className="mx-2 text-gold">·</span>
          <Counter to={data.stats.dishes} className="text-paper" />{" "}
          {WALL.dishes}
        </p>
      </div>

      <ul className="sr-only">
        {data.groups.map((group) => (
          <li key={group.id}>
            <SiteLink href={`/menu#${group.id}`}>
              {group.title}
              {" · "}
              {dishCount(group.count)}
              {group.price ? ` · ${group.price}` : ""}
            </SiteLink>
          </li>
        ))}
      </ul>

      <div className="relative pt-10 pb-24 md:pt-14 md:pb-28 lg:py-44">
        <motion.div
          initial={!reduced && { scaleX: 0, opacity: 0 }}
          whileInView={{ scaleX: 1, opacity: 1 }}
          viewport={{ once: true, margin: "-15% 0px" }}
          transition={{ duration: 1.3, ease: EASE, delay: 0.25 }}
          className="absolute -left-[5%] bottom-9 z-0 w-[110%] rotate-[2.5deg] bg-gold py-2.5 text-ink shadow-[0_18px_40px_rgba(0,0,0,0.45)] md:bottom-10 md:py-3 lg:bottom-auto lg:top-1/2 lg:-translate-y-1/2 lg:rotate-[11deg]"
        >
          <Marquee duration={38} reverse>
            {data.groups.map((group) => (
              <span
                key={group.id}
                className="flex items-center whitespace-nowrap"
              >
                <span className="font-poster text-lg uppercase tracking-wide md:text-xl">
                  {group.title}
                </span>
                <span className="label ml-3 text-ink/70">
                  {dishCount(group.count)}
                  {group.price ? ` · ${group.price}` : ""}
                </span>
                <span className="mx-6 size-1.5 rotate-45 bg-ink md:mx-8" />
              </span>
            ))}
          </Marquee>
        </motion.div>

        <motion.div
          initial={!reduced && { x: "-12%", opacity: 0 }}
          whileInView={{ x: "0%", opacity: 1 }}
          viewport={{ once: true, margin: "-15% 0px" }}
          transition={{ duration: 1.4, ease: EASE }}
          className="relative z-10 -ml-[5%] w-[110%] -rotate-2 border-y border-gold/30 bg-navy-deep py-5 shadow-[0_34px_70px_rgba(0,0,0,0.6)] md:py-7"
        >
          <span
            aria-hidden
            className="absolute inset-x-0 top-1.5 border-t border-dashed border-paper/15"
          />
          <span
            aria-hidden
            className="absolute inset-x-0 bottom-1.5 border-t border-dashed border-paper/15"
          />
          <Marquee duration={46}>
            {data.groups.map((group, index) => {
              const outlined = index % 2 === 1;
              const isActive = active?.id === group.id;
              return (
                <span key={group.id} className="flex items-center">
                  <SiteLink
                    href={`/menu#${group.id}`}
                    tabIndex={-1}
                    onPointerEnter={(event) => {
                      if (event.pointerType === "mouse") setActive(group);
                    }}
                    className="flex items-start gap-2 whitespace-nowrap px-2"
                  >
                    <motion.span
                      style={{
                        skewX: reduced ? 0 : skew,
                        WebkitTextStroke: outlined
                          ? "1.5px var(--color-gold)"
                          : undefined,
                        color: isActive
                          ? "var(--color-gold)"
                          : outlined
                            ? "transparent"
                            : "var(--color-paper)",
                      }}
                      className={`font-poster t-big inline-block transition-[color,opacity] duration-500 ease-out ${active && !isActive ? "opacity-30" : ""}`}
                    >
                      {group.title}
                    </motion.span>
                    <span className="label mt-1 text-gold">
                      {String(group.count).padStart(2, "0")}
                    </span>
                  </SiteLink>
                  <Temple
                    className={`mx-7 h-5 shrink-0 text-gold transition-opacity duration-500 md:mx-10 md:h-6 ${active ? "opacity-30" : ""}`}
                  />
                </span>
              );
            })}
          </Marquee>
        </motion.div>

        <p className="label gutter absolute inset-x-0 bottom-3 hidden text-center text-paper/40 lg:block [@media(hover:none)]:hidden">
          {WALL.hint}
        </p>
      </div>

      <motion.div
        aria-hidden
        style={{ x: followX, y: followY, rotate: reduced ? 0 : tilt }}
        className="pointer-events-none absolute left-0 top-0 z-20"
      >
        <AnimatePresence>
          {active?.image && (
            <motion.div
              key={active.id}
              initial={{
                opacity: 0,
                scale: 0.6,
                clipPath: "inset(50% 0% 50% 0% round 1.25rem)",
              }}
              animate={{
                opacity: 1,
                scale: 1,
                clipPath: "inset(0% 0% 0% 0% round 1.25rem)",
              }}
              exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.25 } }}
              transition={{ duration: 0.55, ease: EASE }}
              className="absolute -left-24 -top-60 h-56 w-48 overflow-hidden rounded-[1.25rem] ring-1 ring-gold/50 shadow-[0_30px_60px_rgba(0,0,0,0.6)]"
            >
              <Img
                src={active.image}
                alt=""
                sizes="200px"
                className="object-cover"
              />
              <span className="absolute inset-0 bg-linear-to-t from-ink/85 via-transparent to-transparent" />
              <span className="label absolute inset-x-3 bottom-3 flex items-center justify-between text-paper">
                {WALL.go}
                <span className="text-gold">↘</span>
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
