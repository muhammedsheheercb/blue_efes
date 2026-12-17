"use client";

import { motion, useReducedMotion, useScroll } from "framer-motion";
import { type CSSProperties, useMemo, useRef, useState } from "react";
import { Img } from "@/components/motion/img";
import { Reveal } from "@/components/motion/reveal";
import { OpenBadge } from "@/components/site/open-badge";
import { SiteLink } from "@/components/site/site-link";
import { Temple } from "@/components/site/temple";
import { BOOK } from "@/content/copy";
import type { Restaurant, SiteData } from "@/data/site";
import { useIsWide } from "@/hooks/use-is-wide";
import { BookingForm } from "./book/booking-form";
import { useClampedTransform } from "./book/clamped-transform";
import { KineticText } from "./book/kinetic";
import type { BookingPick } from "./book/pick";
import { Plate } from "./book/plate";
import { Stamp } from "./book/stamp";
import { TicketDate } from "./book/ticket-date";

/** Width of the ticket stub; the perforation notches sit on its edge. */
const STUB = "21rem";

interface KeyedBookingFormProps {
  restaurant: Restaurant;
  phoneHref: string;
  onPick: (pick: BookingPick) => void;
}

/** Remounts the form (fresh state) whenever it asks to start again. */
function KeyedBookingForm(props: KeyedBookingFormProps) {
  const [round, setRound] = useState(0);
  return (
    <BookingForm
      key={round}
      {...props}
      onAgain={() => setRound((n) => n + 1)}
    />
  );
}

export function Book({ data }: { data: SiteData }) {
  const still = useReducedMotion() ?? false;
  const wide = useIsWide();
  const ref = useRef<HTMLElement>(null);
  const [pick, setPick] = useState<BookingPick | null>(null);
  const done = [
    !!(pick?.date && pick.time),
    !!(pick?.date && pick.time),
    !!pick?.sent,
  ];
  const { restaurant, links, hours } = data;
  const phone =
    restaurant?.phone ?? links.phoneHref?.replace(/^tel:/, "") ?? null;
  const name = restaurant?.name ?? "Blue Efes";
  const plates = useMemo(
    () =>
      data.menu
        .flatMap((s) => [...s.items, ...s.groups.flatMap((g) => g.items)])
        .filter((d) => d.photo && d.available)
        .slice(-2),
    [data.menu],
  );

  const { scrollYProgress: through } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const { scrollYProgress: entering } = useScroll({
    target: ref,
    offset: ["start 0.9", "start 0.15"],
  });
  const { scrollYProgress: leaving } = useScroll({
    target: ref,
    offset: ["end 1.25", "end 0.75"],
  });
  const wallY = useClampedTransform(through, [0, 1], ["-8%", "8%"]);
  const leftPlateY = useClampedTransform(through, [0, 1], [140, -160]);
  const rightPlateY = useClampedTransform(through, [0, 1], [-80, 120]);
  const plateRotate = useClampedTransform(through, [0, 1], [-30, 40]);
  const ticketY = useClampedTransform(entering, [0, 1], [120, 0]);
  const ticketRotate = useClampedTransform(entering, [0, 1], [-3.5, 0]);

  const notches = `radial-gradient(circle 0.85rem at calc(100% - ${STUB}) 0, transparent 98%, #000 100%), radial-gradient(circle 0.85rem at calc(100% - ${STUB}) 100%, transparent 98%, #000 100%)`;

  return (
    <section ref={ref} id="book" className="scroll-mt-0 max-lg:mt-4">
      <div className="relative flex min-h-svh flex-col justify-center overflow-clip bg-ink text-paper">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <motion.div
            className="absolute -inset-y-[12%] inset-x-0"
            style={still ? undefined : { y: wallY }}
          >
            <Img
              src={BOOK.wall}
              alt=""
              sizes="100vw"
              className="object-cover saturate-[0.85]"
            />
          </motion.div>
          <span className="absolute inset-0 bg-[#0a1230]/70" />
          <span className="absolute inset-0 bg-linear-to-b from-ink via-transparent to-ink" />
          <span className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_45%,transparent_30%,rgb(6_10_24/0.75)_100%)]" />
          <span className="candle-flicker absolute inset-x-0 top-0 h-[70%] bg-[radial-gradient(ellipse_55%_70%_at_50%_0%,rgb(255_226_160/0.2),transparent_70%)] mix-blend-screen" />
          <span
            className="heat-blob bg-[#2f6fd0]"
            style={
              {
                left: "-12%",
                bottom: "-10%",
                width: "52%",
                height: "56%",
                opacity: 0.3,
                "--dur": "10s",
                "--delay": "1.5s",
              } as CSSProperties
            }
          />
        </div>
        <motion.div
          aria-hidden
          style={still ? undefined : { y: leftPlateY, rotate: plateRotate }}
          className="pointer-events-none absolute -left-[7rem] top-[30%] hidden w-[19rem] lg:block"
        >
          <span className="absolute inset-[3%] translate-x-[4%] translate-y-[8%] rounded-full bg-black/70 blur-[22px]" />
          <Plate
            photo={plates[0]?.photo ?? null}
            name=""
            sizes="320px"
            className="w-full text-[1rem]"
          />
        </motion.div>
        <motion.div
          aria-hidden
          style={still ? undefined : { y: rightPlateY, rotate: plateRotate }}
          className="pointer-events-none absolute -right-[5.5rem] top-[52%] hidden w-[15rem] lg:block"
        >
          <span className="absolute inset-[3%] translate-x-[4%] translate-y-[8%] rounded-full bg-black/70 blur-[20px]" />
          <Plate
            photo={plates[1]?.photo ?? null}
            name=""
            sizes="260px"
            className="w-full text-[0.85rem]"
          />
        </motion.div>
        <div className="relative px-[clamp(1.25rem,4vw,3.5rem)] pt-14 text-center sm:pt-20">
          <Reveal>
            <p className="eyebrow inline-flex items-center gap-3 text-gold">
              <span aria-hidden className="h-px w-8 bg-gold" />
              {BOOK.eyebrow}
              <span aria-hidden className="h-px w-8 bg-gold" />
            </p>
          </Reveal>
          <h2 className="sr-only">{BOOK.lines.join(" ")}</h2>
          <Reveal delay={0.08}>
            <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-paper/75">
              {BOOK.body}
            </p>
          </Reveal>
        </div>
        <div className="relative mt-8 sm:mt-10">
          <KineticText
            progress={entering}
            from={1}
            outlined={false}
            still={still}
          />
          <div className="relative z-10 mt-6 lg:-mt-[4.5vw] px-[clamp(0.75rem,4vw,3.5rem)]">
            <motion.div
              style={still ? undefined : { y: ticketY, rotate: ticketRotate }}
              className="relative mx-auto max-w-[70rem]"
            >
              <div className="drop-shadow-[0_50px_70px_rgba(0,0,0,0.7)]">
                <div
                  className="grid overflow-hidden rounded-[2rem] text-ink lg:grid-cols-[minmax(0,1fr)_21rem]"
                  style={{
                    ...(wide
                      ? {
                          WebkitMaskImage: notches,
                          maskImage: notches,
                          WebkitMaskComposite: "source-in",
                          maskComposite: "intersect",
                        }
                      : undefined),
                    background:
                      "linear-gradient(180deg, #fffdf8 0%, #f6efdf 100%)",
                  }}
                >
                  <div className="relative order-first flex flex-col border-b-2 border-dashed border-ink/20 px-6 pb-5 pt-6 sm:p-8 lg:order-last lg:border-b-0 lg:border-l-2">
                    <p className="label text-ink/55">{BOOK.ticket}</p>
                    <p className="font-poster mt-2 text-[clamp(2rem,3vw,2.6rem)]">
                      {name}
                    </p>
                    {restaurant ? (
                      <div className="mt-6 max-lg:hidden">
                        <TicketDate
                          timezone={restaurant.timezone}
                          locale={restaurant.locale}
                          pick={pick}
                        />
                      </div>
                    ) : null}
                    <div className="mt-4 flex flex-wrap items-center gap-2 lg:mt-6">
                      {restaurant ? (
                        <OpenBadge
                          restaurant={restaurant}
                          className="bg-ink text-paper"
                        />
                      ) : null}
                    </div>
                    {hours ? (
                      <p className="mt-3 text-sm text-ink/60 max-lg:hidden">
                        {hours.line}
                      </p>
                    ) : null}
                    <ol className="mt-7 hidden border-t border-ink/15 lg:block">
                      {BOOK.steps.map((step, i) => (
                        <motion.li
                          key={step}
                          initial={!still && { opacity: 0, x: 18 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true, margin: "-8% 0px" }}
                          transition={{
                            duration: 0.6,
                            delay: 0.15 + 0.1 * i,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className="flex items-center gap-3 border-b border-ink/15 py-3"
                        >
                          <span
                            className={`font-poster flex size-8 shrink-0 items-center justify-center rounded-full text-[0.95rem] transition-colors duration-500 ${done[i] ? "bg-gold text-ink" : "bg-navy text-gold"}`}
                          >
                            {done[i] ? "✓" : i + 1}
                          </span>
                          <span
                            className={`text-[0.95rem] transition-opacity duration-500 ${done[i] ? "opacity-50" : ""}`}
                          >
                            {step}
                          </span>
                        </motion.li>
                      ))}
                    </ol>
                    {links.phoneHref && phone ? (
                      <p className="mt-5 text-sm text-ink/60">
                        {BOOK.call}
                        <SiteLink
                          href={links.phoneHref}
                          className="ml-1.5 inline-flex min-h-11 items-center font-semibold text-navy underline-offset-4 hover:underline"
                        >
                          {phone}
                        </SiteLink>
                      </p>
                    ) : null}
                    <div className="mt-auto hidden pr-28 pt-6 lg:block">
                      <span
                        aria-hidden
                        className="block h-9 w-32 opacity-75"
                        style={{
                          background:
                            "repeating-linear-gradient(90deg, var(--color-ink) 0 2px, transparent 2px 4px, var(--color-ink) 4px 5px, transparent 5px 9px, var(--color-ink) 9px 12px, transparent 12px 14px)",
                        }}
                      />
                      <p className="mt-3 text-xs text-ink/50">{BOOK.foot}</p>
                    </div>
                  </div>
                  <div className="flex min-w-0 p-3 sm:p-5">
                    <div className="relative min-w-0 flex-1 overflow-clip rounded-[1.25rem] bg-navy-deep text-paper shadow-[inset_0_0_0_1px_rgba(242,205,109,0.18)]">
                      {restaurant ? (
                        <KeyedBookingForm
                          restaurant={restaurant}
                          phoneHref={links.phoneHref}
                          onPick={setPick}
                        />
                      ) : (
                        <div className="flex min-h-[320px] flex-col items-center justify-center px-6 py-10 text-center">
                          <Temple className="h-8 text-gold" />
                          <p className="font-poster mt-5 text-[1.8rem] leading-none text-paper">
                            {BOOK.offline}
                          </p>
                          {links.phoneHref ? (
                            <SiteLink
                              href={links.phoneHref}
                              className="pill pill-gold mt-6"
                            >
                              Call the restaurant
                            </SiteLink>
                          ) : null}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              <motion.div
                animate={
                  pick?.sent && !still
                    ? { scale: [1, 1.55, 0.94, 1], rotate: [0, -16, 5, 0] }
                    : { scale: 1, rotate: 0 }
                }
                transition={{
                  duration: 0.9,
                  ease: [0.16, 1, 0.3, 1],
                  delay: 0.25,
                }}
                className="absolute -right-2 -top-5 z-10 size-24 sm:size-28 lg:-bottom-12 lg:-right-8 lg:top-auto lg:size-32"
              >
                <Stamp
                  text={`${BOOK.stamp} · ${name} · `.toUpperCase()}
                  progress={through}
                  still={still}
                />
              </motion.div>
            </motion.div>
          </div>
          <div className="mt-5 pb-10 sm:pb-14 lg:-mt-[4vw]">
            <KineticText progress={leaving} from={-1} outlined still={still} />
          </div>
        </div>
      </div>
    </section>
  );
}
