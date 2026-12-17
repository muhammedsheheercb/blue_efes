"use client";

import { LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { useMemo, useState } from "react";
import { Reveal } from "@/components/motion/reveal";
import { Wordmark } from "@/components/site/wordmark";
import { WAYS } from "@/content/copy";
import type { SiteData } from "@/data/site";
import { useIsWide } from "@/hooks/use-is-wide";
import { BookDoor } from "./ways/book-door";
import { OrderDoor } from "./ways/order-door";
import { DOORS, type Door } from "./ways/shared";
import { VisitDoor } from "./ways/visit-door";

/** "Three ways in": Book. Order. Or just turn up. — three expanding doors (desktop only). */
export function Ways({ data }: { data: SiteData }) {
  const still = useReducedMotion() ?? false;
  const wide = useIsWide();
  const [active, setActive] = useState<Door>("book");
  const plates = useMemo(
    () =>
      data.menu
        .flatMap((section) => [
          ...section.items,
          ...section.groups.flatMap((group) => group.items),
        ])
        .filter((dish) => dish.photo && dish.available)
        .slice(0, 3),
    [data.menu],
  );

  const sign = (
    <div aria-hidden className="flex flex-col items-center">
      <span className="h-1.5 w-16 rounded-full bg-ink" />
      <div className="sign-swing flex flex-col items-center">
        <span className="h-10 w-[3px] bg-linear-to-b from-ink to-gold-deep sm:h-14" />
        <Wordmark
          size="xl"
          className="-mt-1 drop-shadow-[0_18px_22px_rgba(12,23,48,0.35)]"
        />
      </div>
    </div>
  );

  if (!wide) return null;

  return (
    <section id="ways" className="gutter py-20 sm:py-28">
      <div className="mx-auto max-w-[100rem]">
        <div className="flex items-start justify-between gap-10">
          <div className="min-w-0">
            <p className="eyebrow mb-5 flex items-center gap-3 text-mist">
              <span aria-hidden className="h-px w-8 bg-gold-deep" />
              {WAYS.eyebrow}
            </p>
            <LayoutGroup id="ways-words">
              <h2 className="font-poster flex flex-wrap gap-x-[0.28em] gap-y-1 text-[clamp(3rem,7.4vw,8rem)]">
                {DOORS.map((door) => {
                  const on = active === door;
                  return (
                    <button
                      key={door}
                      type="button"
                      aria-pressed={on}
                      onPointerEnter={() => setActive(door)}
                      onFocus={() => setActive(door)}
                      onClick={() => setActive(door)}
                      className="font-poster relative pb-[0.12em] uppercase leading-[0.9] outline-none transition-colors duration-500"
                      style={
                        on
                          ? { color: "var(--color-ink)" }
                          : {
                              color: "transparent",
                              WebkitTextStroke: "1.5px rgb(12 23 48 / 0.4)",
                            }
                      }
                    >
                      {WAYS.doors[door].word}
                      {on ? (
                        <motion.span
                          layoutId="word-bar"
                          className="absolute inset-x-0 bottom-0 h-[0.07em] rounded-full bg-gold-deep"
                          transition={{
                            type: "spring",
                            stiffness: 300,
                            damping: 30,
                          }}
                        />
                      ) : null}
                    </button>
                  );
                })}
              </h2>
            </LayoutGroup>
          </div>
          <Reveal className="-mt-6 hidden shrink-0 xl:block" y={-20}>
            {sign}
          </Reveal>
        </div>
        <Reveal delay={0.1}>
          <div className="mt-12 flex h-[min(72vh,42rem)] gap-3">
            {DOORS.map((door) => {
              const open = active === door;
              return (
                <motion.article
                  key={door}
                  tabIndex={0}
                  aria-label={WAYS.doors[door].k}
                  onPointerEnter={() => setActive(door)}
                  onFocus={() => setActive(door)}
                  onClick={() => setActive(door)}
                  initial={false}
                  animate={{ flexGrow: open ? 4.2 : 1 }}
                  transition={
                    still
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 110, damping: 20 }
                  }
                  className={`relative min-w-0 basis-0 overflow-hidden rounded-[2.5rem] outline-none focus-visible:ring-2 focus-visible:ring-gold-deep ${open ? "" : "cursor-pointer"}`}
                >
                  {door === "book" ? (
                    <BookDoor data={data} open={open} still={still} />
                  ) : door === "order" ? (
                    <OrderDoor
                      data={data}
                      open={open}
                      still={still}
                      plates={plates}
                    />
                  ) : (
                    <VisitDoor data={data} open={open} still={still} />
                  )}
                </motion.article>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
