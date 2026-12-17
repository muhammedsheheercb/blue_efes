"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Fragment } from "react";
import { Marquee } from "@/components/motion/marquee";
import { Temple } from "@/components/site/temple";
import { OFFER } from "@/content/copy";

export function OfferBand() {
  const reduced = useReducedMotion() ?? false;
  if (!OFFER.text) return null;

  const tape = (
    <span className="flex items-center gap-5 pr-5 md:gap-7 md:pr-7">
      <span className="font-poster text-[clamp(1.6rem,7.4vw,2.6rem)] leading-none uppercase tracking-[0.02em] whitespace-nowrap">
        {OFFER.text}
      </span>
      <span className="relative flex size-2.5 shrink-0">
        <span className="absolute inset-0 animate-ping rounded-full bg-ink/70 motion-reduce:hidden" />
        <span className="relative size-2.5 rounded-full bg-ink" />
      </span>
      <Temple className="h-6 w-auto shrink-0 text-ink md:h-7" />
      <span className="relative flex size-2.5 shrink-0">
        <span className="relative size-2.5 rounded-full bg-ink" />
      </span>
    </span>
  );

  return (
    <section
      aria-label={OFFER.text}
      className="relative z-10 overflow-x-clip bg-ink py-7 md:py-10"
    >
      <motion.div
        initial={!reduced && { opacity: 0, scale: 1.35, rotate: -9 }}
        whileInView={{ opacity: 1, scale: 1, rotate: -2 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ type: "spring", stiffness: 260, damping: 14, mass: 0.9 }}
        style={reduced ? { rotate: -2 } : undefined}
        className="-mx-[6%]"
      >
        <div className="offer-beat">
          <div className="offer-flash offer-sheen relative overflow-hidden bg-gold py-3.5 text-ink shadow-[0_18px_40px_-12px_rgb(242_205_109/0.55)] md:py-4">
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-1.5 border-t border-dashed border-ink/35"
            />
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-0 bottom-1.5 border-b border-dashed border-ink/35"
            />
            <p className="sr-only">{OFFER.text}</p>
            {reduced ? (
              <div aria-hidden className="flex justify-center">
                {tape}
              </div>
            ) : (
              <Marquee duration={9} className="relative">
                {[0, 1, 2].map((i) => (
                  <Fragment key={i}>{tape}</Fragment>
                ))}
              </Marquee>
            )}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
