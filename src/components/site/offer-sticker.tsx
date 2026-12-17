"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useId, useState } from "react";
import { OFFER } from "@/content/copy";

const STORAGE_KEY = "blue-efes:offer-sticker-closed";

function isField(target: EventTarget | null) {
  return (
    target instanceof HTMLElement && target.matches("input, textarea, select")
  );
}

function Badge({ still }: { still: boolean }) {
  const id = useId();
  return (
    <div
      aria-hidden
      className="relative size-full drop-shadow-[0_12px_18px_rgba(6,10,24,0.55)]"
    >
      <motion.svg
        viewBox="0 0 200 200"
        className="size-full text-ink"
        animate={still ? undefined : { rotate: 360 }}
        transition={{
          duration: 14,
          ease: "linear",
          repeat: Number.POSITIVE_INFINITY,
        }}
      >
        <defs>
          <path
            id={id}
            d="M100,100 m-76,0 a76,76 0 1,1 152,0 a76,76 0 1,1 -152,0"
          />
        </defs>
        <circle cx="100" cy="100" r="98" fill="var(--color-gold)" />
        <circle
          cx="100"
          cy="100"
          r="92"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.35"
          strokeWidth="1.5"
          strokeDasharray="4 5"
        />
        <circle cx="100" cy="100" r="62" fill="var(--color-navy-deep)" />
        <text
          fill="currentColor"
          fontSize="22"
          fontWeight="900"
          style={{ fontFamily: "var(--font-poster)", letterSpacing: "0.12em" }}
        >
          <textPath href={`#${id}`} textLength="470" lengthAdjust="spacing">
            {OFFER.ring}
          </textPath>
        </text>
      </motion.svg>
      <span className="absolute inset-0 flex flex-col items-center justify-center text-gold">
        <span className="font-poster text-[1.55rem] leading-none md:text-[2.1rem]">
          {OFFER.big}
        </span>
        <span className="mt-0.5 text-[0.44rem] font-semibold tracking-[0.06em] uppercase md:text-[0.58rem]">
          {OFFER.small}
        </span>
      </span>
    </div>
  );
}

export function OfferSticker() {
  const reduced = useReducedMotion() ?? false;
  const [ready, setReady] = useState(false);
  const [closed, setClosed] = useState(false);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(
      () => {
        try {
          if (sessionStorage.getItem(STORAGE_KEY)) setClosed(true);
        } catch {}
        setReady(true);
      },
      reduced ? 0 : 1200,
    );
    const onIn = (e: FocusEvent) => isField(e.target) && setTyping(true);
    const onOut = (e: FocusEvent) => isField(e.target) && setTyping(false);
    document.addEventListener("focusin", onIn);
    document.addEventListener("focusout", onOut);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("focusin", onIn);
      document.removeEventListener("focusout", onOut);
    };
  }, [reduced]);

  return (
    <AnimatePresence>
      {!ready || closed || typing ? null : (
        <motion.aside
          key="offer-sticker"
          aria-label={OFFER.text}
          initial={
            reduced ? { opacity: 0 } : { scale: 0, rotate: -45, opacity: 0 }
          }
          animate={
            reduced
              ? { opacity: 1, rotate: -8 }
              : { scale: 1, rotate: -8, opacity: 1 }
          }
          exit={{
            opacity: 0,
            scale: reduced ? 1 : 0.6,
            transition: { duration: 0.25 },
          }}
          transition={{ type: "spring", stiffness: 240, damping: 13 }}
          className="pointer-events-none fixed right-3 bottom-[calc(env(safe-area-inset-bottom)+5.25rem)] z-30 size-[5.25rem] md:right-6 md:bottom-6 md:size-28"
        >
          <div className="offer-bob size-full">
            <Badge still={reduced} />
          </div>
          <button
            type="button"
            onClick={() => {
              setClosed(true);
              try {
                sessionStorage.setItem(STORAGE_KEY, "1");
              } catch {}
            }}
            aria-label={OFFER.close}
            className="pointer-events-auto absolute -top-1 -right-1 flex size-8 items-center justify-center rounded-full md:top-0 md:right-0"
          >
            <span className="flex size-6 items-center justify-center rounded-full bg-navy-deep text-gold ring-2 ring-gold shadow-[0_4px_10px_rgba(6,10,24,0.6)] transition-transform hover:scale-110 md:size-7">
              <svg
                viewBox="0 0 24 24"
                className="size-3 md:size-3.5"
                aria-hidden
              >
                <path
                  d="M6 6l12 12M18 6L6 18"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </button>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
