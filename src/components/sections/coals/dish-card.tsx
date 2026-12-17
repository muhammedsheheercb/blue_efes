"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { type CSSProperties, type RefObject, useRef } from "react";
import { MaybeCoverflow } from "@/components/motion/coverflow";
import { Img } from "@/components/motion/img";
import { Temple } from "@/components/site/temple";
import type { RailDish } from "@/data/site";

interface DishCardProps {
  dish: RailDish;
  index: number;
  still: boolean;
  flow: RefObject<HTMLElement | null> | null;
}

export function DishCard({ dish, index, still, flow }: DishCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-10, 10]), {
    stiffness: 160,
    damping: 16,
  });
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [8, -8]), {
    stiffness: 160,
    damping: 16,
  });
  const soldOut = !dish.available;
  const tilt = index % 2 ? 1.6 : -2;

  return (
    <motion.li
      className="w-[78vw] max-w-[20rem] shrink-0 snap-center sm:w-[20rem]"
      style={{ perspective: "1100px" }}
      initial={!still && { opacity: 0, y: -70, rotate: 4 * tilt }}
      whileInView={{ opacity: 1, y: 0, rotate: tilt }}
      whileHover={still ? undefined : { rotate: 0, y: -10 }}
      viewport={{ once: true, margin: "-8% 0px" }}
      transition={{
        type: "spring",
        stiffness: 140,
        damping: 15,
        delay: 0.07 * index,
      }}
    >
      <MaybeCoverflow container={flow ?? undefined}>
        <motion.div
          ref={cardRef}
          onPointerMove={(e) => {
            if (e.pointerType !== "mouse" || still) return;
            const el = cardRef.current;
            if (!el) return;
            const r = el.getBoundingClientRect();
            px.set((e.clientX - r.left) / r.width - 0.5);
            py.set((e.clientY - r.top) / r.height - 0.5);
            el.style.setProperty("--gx", `${e.clientX - r.left}px`);
            el.style.setProperty("--gy", `${e.clientY - r.top}px`);
          }}
          onPointerLeave={() => {
            px.set(0);
            py.set(0);
          }}
          style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
          className={`group relative aspect-[3/4] overflow-hidden rounded-[1.75rem] border border-paper/15 bg-navy-deep shadow-[0_40px_70px_-30px_rgba(0,0,0,0.8)] ${soldOut ? "opacity-60" : ""}`}
        >
          {dish.photo ? (
            <>
              <div className="absolute inset-0 transition-transform duration-[1.4s] ease-out-expo group-hover:scale-110">
                <Img
                  src={dish.photo}
                  alt={dish.name}
                  sizes="320px"
                  className={`object-cover ${soldOut ? "grayscale" : ""}`}
                />
              </div>
              <span className="absolute inset-0 bg-linear-to-t from-ink via-ink/25 to-ink/10" />
            </>
          ) : (
            <>
              <span
                className="heat-blob bg-ember"
                style={
                  {
                    left: "-20%",
                    bottom: "-30%",
                    width: "140%",
                    height: "60%",
                    "--dur": `${5 + (index % 3)}s`,
                  } as CSSProperties
                }
              />
              <Temple className="absolute -right-6 -top-4 h-40 text-paper/[0.06]" />
            </>
          )}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            style={{
              background:
                "radial-gradient(260px circle at var(--gx, 50%) var(--gy, 30%), rgb(255 255 255 / 0.16), transparent 60%)",
            }}
          />
          <div className="absolute inset-x-0 top-0 flex items-start justify-between p-5">
            <span className="label text-paper/70">
              {String(index + 1).padStart(2, "0")}
            </span>
            {soldOut ? (
              <span className="label rounded-full bg-paper px-3 py-1.5 text-ink">
                Sold out
              </span>
            ) : dish.price ? (
              <span className="rounded-full bg-gold px-3.5 py-1.5 text-sm font-semibold text-ink">
                {dish.price}
              </span>
            ) : null}
          </div>
          <div className="absolute inset-x-0 bottom-0 p-5">
            <h3
              className={`font-poster text-paper ${dish.photo ? "text-[2.1rem]" : "text-[clamp(2.6rem,4vw,3.4rem)]"}`}
            >
              {dish.name}
            </h3>
            {dish.note ? (
              <p
                className={`mt-3 text-sm leading-relaxed text-paper/80 ${dish.photo ? "lg:max-h-0 lg:translate-y-2 lg:overflow-hidden lg:opacity-0 lg:transition-all lg:duration-500 lg:group-hover:max-h-24 lg:group-hover:translate-y-0 lg:group-hover:opacity-100" : ""}`}
              >
                {dish.note}
              </p>
            ) : null}
          </div>
        </motion.div>
      </MaybeCoverflow>
    </motion.li>
  );
}
