"use client";

import { motion } from "framer-motion";
import { SiteLink } from "@/components/site/site-link";
import { WAYS } from "@/content/copy";
import type { SiteData } from "@/data/site";
import { useNow } from "@/hooks/use-now";
import { EASE } from "./shared";

const PILL =
  "flex h-[4.5rem] w-[3.2rem] shrink-0 flex-col items-center justify-center rounded-2xl border transition-[transform,background-color,border-color,color] duration-500 ease-out-expo";

/** The next seven days as pills, each linking to the booking form. */
export function DayPicker({ data, still }: { data: SiteData; still: boolean }) {
  const now = useNow();
  const copy = WAYS.doors.book;
  if (!now || !data.hours || !data.restaurant) return null;
  const { timezone, locale } = data.restaurant;
  const format = (
    date: Date,
    options: Intl.DateTimeFormatOptions,
    loc: string = locale,
  ) => {
    try {
      return new Intl.DateTimeFormat(loc, {
        ...options,
        timeZone: timezone,
      }).format(date);
    } catch {
      return new Intl.DateTimeFormat(loc, options).format(date);
    }
  };
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(now.getTime() + 864e5 * i);
    const weekday = format(date, { weekday: "long" }, "en-GB").toLowerCase();
    const row = data.hours.rows.find((r) => r.weekday === weekday);
    return {
      i,
      label: i === 0 ? copy.today : format(date, { weekday: "short" }),
      num: format(date, { day: "numeric" }),
      closed: row?.closed ?? false,
      value: row?.value ?? "",
    };
  });

  return (
    <div>
      <p className="label mb-2.5 text-paper/60">{copy.pick}</p>
      <ul className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
        {days.map((day) => (
          <motion.li
            key={day.i}
            initial={!still && { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.5,
              delay: 0.32 + 0.045 * day.i,
              ease: EASE,
            }}
          >
            {day.closed ? (
              <span
                className={`${PILL} border-paper/10 text-paper/35`}
                title={copy.closed}
              >
                <span className="text-[0.66rem] font-medium uppercase tracking-wider">
                  {day.label}
                </span>
                <span className="font-poster text-[1.5rem] leading-none line-through decoration-paper/30">
                  {day.num}
                </span>
                <span className="mt-0.5 text-[0.56rem] uppercase tracking-wider">
                  {copy.closed}
                </span>
              </span>
            ) : (
              <SiteLink
                href="#book"
                title={day.value}
                className={`${PILL} ${day.i === 0 ? "border-gold bg-gold text-ink" : "border-paper/25 bg-paper/[0.06] text-paper hover:-translate-y-1 hover:border-gold hover:bg-gold hover:text-ink"}`}
              >
                <span className="text-[0.66rem] font-medium uppercase tracking-wider">
                  {day.label}
                </span>
                <span className="font-poster text-[1.7rem] leading-none">
                  {day.num}
                </span>
              </SiteLink>
            )}
          </motion.li>
        ))}
      </ul>
    </div>
  );
}
