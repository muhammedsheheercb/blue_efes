"use client";

import { motion } from "framer-motion";
import { useId } from "react";
import { Magnetic } from "@/components/motion/magnetic";
import { SiteLink } from "@/components/site/site-link";
import { FOOTER } from "@/content/copy";

/** Rotating "BOOK A TABLE ·" text ring around a gold arrow button. */
export function BookRing({ still }: { still: boolean }) {
  const pathId = useId();
  const ringText =
    `${FOOTER.cta} · ${FOOTER.cta} · ${FOOTER.cta} · `.toUpperCase();
  return (
    <Magnetic strength={0.22}>
      <SiteLink
        href="#book"
        aria-label={FOOTER.cta}
        className="group relative flex size-[10.5rem] items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-gold sm:size-[12.5rem]"
      >
        <motion.svg
          aria-hidden
          viewBox="0 0 200 200"
          className="absolute inset-0 size-full text-gold"
          animate={still ? undefined : { rotate: 360 }}
          transition={{ duration: 22, ease: "linear", repeat: Infinity }}
        >
          <defs>
            <path
              id={pathId}
              d="M100,100 m-90,0 a90,90 0 1,1 180,0 a90,90 0 1,1 -180,0"
            />
          </defs>
          <text
            fill="currentColor"
            fontSize="15.5"
            fontWeight="900"
            style={{
              fontFamily: "var(--font-poster)",
              letterSpacing: "0.16em",
            }}
          >
            <textPath
              href={`#${pathId}`}
              textLength="560"
              lengthAdjust="spacing"
            >
              {ringText}
            </textPath>
          </text>
        </motion.svg>
        <span className="relative flex size-[62%] flex-col items-center justify-center rounded-full bg-gold text-ink shadow-[0_18px_40px_-12px_rgba(242,205,109,0.55)] transition-transform duration-500 ease-out-expo group-hover:scale-110">
          <svg
            viewBox="0 0 24 24"
            className="size-8 transition-transform duration-500 ease-out-expo group-hover:-translate-y-1 group-hover:translate-x-1"
            aria-hidden
          >
            <path
              d="M6 18 18 6M8 6h10v10"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </SiteLink>
    </Magnetic>
  );
}
