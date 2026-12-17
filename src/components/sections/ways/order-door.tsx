"use client";

import { motion } from "framer-motion";
import { SiteLink } from "@/components/site/site-link";
import { WAYS } from "@/content/copy";
import type { Dish, SiteData } from "@/data/site";
import { Plate } from "./plate";
import { RouteLine } from "./route-line";
import { DoorFrame, EASE, Rise } from "./shared";

/** Fanned-out positions of the three plates when the door is open. */
const FAN = [
  { x: "-58%", y: "16%", r: -14, s: 0.8 },
  { x: "0%", y: "-10%", r: 3, s: 1 },
  { x: "58%", y: "18%", r: 15, s: 0.8 },
];

interface OrderDoorProps {
  data: SiteData;
  open: boolean;
  still: boolean;
  plates: Dish[];
}

/** Door 02: gold door, delivery route and a stack of plates that fans out. */
export function OrderDoor({ data, open, still, plates }: OrderDoorProps) {
  const copy = WAYS.doors.order;
  const groups = data.groups.slice(0, 6);

  return (
    <>
      <span className="absolute inset-0 bg-gold" />
      <span
        aria-hidden
        className="heat-blob bg-ember"
        style={{
          right: "-18%",
          top: "-30%",
          width: "80%",
          height: "70%",
          opacity: 0.38,
        }}
      />
      <motion.span
        aria-hidden
        animate={still ? undefined : { rotate: 360 }}
        transition={{ duration: 140, ease: "linear", repeat: Infinity }}
        className="absolute right-[-22%] top-1/2 aspect-square w-[92%] -translate-y-1/2 rounded-full"
        style={{
          background:
            "repeating-conic-gradient(from 0deg, rgb(12 23 48 / 0.07) 0deg 5deg, transparent 5deg 12deg)",
          WebkitMaskImage: "radial-gradient(circle, #000 18%, transparent 66%)",
          maskImage: "radial-gradient(circle, #000 18%, transparent 66%)",
        }}
      />
      {open ? (
        <motion.div
          initial={!still && { opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3, ease: EASE }}
          className="absolute left-[7%] top-[11%] hidden w-[min(40%,22rem)] sm:block"
        >
          <RouteLine still={still} from={copy.from} to={copy.to} />
        </motion.div>
      ) : null}
      {plates.length ? (
        <div
          className={`absolute right-[15%] w-[min(30%,17rem)] ${open ? "top-[19%] -translate-y-1/2 sm:top-[46%] sm:right-[21%]" : "top-[8%]"}`}
        >
          <div className="relative aspect-square">
            {plates.map((dish, i) => (
              <motion.div
                key={dish.id}
                className="absolute inset-0"
                initial={false}
                animate={
                  open
                    ? {
                        x: FAN[i].x,
                        y: FAN[i].y,
                        rotate: FAN[i].r,
                        scale: FAN[i].s,
                      }
                    : { x: "0%", y: `${3 * i}%`, rotate: 5 * i, scale: 0.9 }
                }
                transition={{
                  type: "spring",
                  stiffness: 120,
                  damping: 15,
                  delay: open ? 0.12 + 0.07 * i : 0,
                }}
                style={{ zIndex: i === 1 ? 3 : 1 }}
              >
                <motion.div
                  animate={still || !open ? undefined : { y: [0, -9, 0] }}
                  transition={{
                    duration: 5 + 0.9 * i,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: 0.5 * i,
                  }}
                  className="relative"
                >
                  <span
                    aria-hidden
                    className="absolute inset-[4%] translate-x-[5%] translate-y-[11%] rounded-full bg-ink/55 blur-[16px]"
                  />
                  <Plate
                    photo={dish.photo}
                    name={dish.name}
                    sizes="260px"
                    className="w-full text-[0.8rem]"
                  />
                  {open ? (
                    <motion.p
                      initial={!still && { opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.5,
                        delay: 0.5 + 0.08 * i,
                        ease: EASE,
                      }}
                      style={{ rotate: -FAN[i].r }}
                      className="absolute left-1/2 top-[94%] hidden w-max max-w-[11rem] -translate-x-1/2 rounded-full bg-ink px-3 py-1.5 text-center text-[0.72rem] font-semibold text-paper shadow-lg sm:block"
                    >
                      {dish.name}
                      {dish.priceLabel ? (
                        <span className="ml-1.5 text-gold">
                          {dish.priceLabel}
                        </span>
                      ) : null}
                    </motion.p>
                  ) : null}
                </motion.div>
              </motion.div>
            ))}
          </div>
        </div>
      ) : null}
      <DoorFrame
        open={open}
        tone="light"
        numeral="02"
        title={copy.k}
        still={still}
      >
        <Rise delay={0.18} still={still}>
          <p className="max-w-sm text-lg leading-relaxed text-ink/80">
            {copy.d}
          </p>
        </Rise>
        {groups.length ? (
          <Rise delay={0.24} still={still}>
            <div className="mt-5 flex max-w-md flex-wrap items-center gap-1.5">
              <span className="label mr-1 text-ink/60">{copy.onMenu}</span>
              {groups.map((group) => (
                <span
                  key={group.id}
                  className="rounded-full border border-ink/25 px-2.5 py-1 text-[0.74rem] font-medium text-ink/80"
                >
                  {group.title}
                </span>
              ))}
              <span className="rounded-full bg-ink/10 px-2.5 py-1 text-[0.74rem] font-semibold text-ink tabular-nums">
                {data.stats.dishes} dishes
              </span>
            </div>
          </Rise>
        ) : null}
        <Rise delay={0.32} still={still}>
          {data.links.order ? (
            <SiteLink href={data.links.order} className="pill pill-ink mt-7">
              {copy.cta} <span aria-hidden>↗</span>
            </SiteLink>
          ) : (
            <p className="mt-6 max-w-sm border-t border-ink/20 pt-3 text-[0.95rem] text-ink/70">
              {copy.off}
            </p>
          )}
        </Rise>
      </DoorFrame>
    </>
  );
}
