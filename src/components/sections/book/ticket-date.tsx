"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useNow } from "@/hooks/use-now";
import type { BookingPick } from "./pick";

interface TicketDateProps {
  timezone: string;
  locale: string;
  pick: BookingPick | null;
}

/** The big date on the ticket stub: today, or the night picked in the form. */
export function TicketDate({ timezone, locale, pick }: TicketDateProps) {
  const now = useNow();
  if (!now) return <span className="block h-[4.4rem]" />;
  const date = pick?.date ? new Date(`${pick.date}T12:00:00Z`) : now;
  const timeZone = pick?.date ? "UTC" : timezone;
  const format = (options: Intl.DateTimeFormatOptions) => {
    try {
      return new Intl.DateTimeFormat(locale, { ...options, timeZone }).format(
        date,
      );
    } catch {
      return new Intl.DateTimeFormat(locale, options).format(date);
    }
  };
  const summary = pick?.time
    ? `${pick.time}${pick.late ? " · late" : ""} · ${pick.guests} ${pick.guests === 1 ? "guest" : "guests"}`
    : null;
  return (
    <div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.p
          key={pick?.date ?? "today"}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8, transition: { duration: 0.12 } }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="flex items-end gap-3 leading-none"
        >
          <span className="font-poster text-[4.4rem] leading-[0.8]">
            {format({ day: "numeric" })}
          </span>
          <span className="pb-1">
            <span className="label block text-ink/55">
              {format({ weekday: "long" })}
            </span>
            <span className="font-poster mt-1 block text-[1.5rem]">
              {format({ month: "long" })}
            </span>
          </span>
        </motion.p>
      </AnimatePresence>
      <p
        aria-live="polite"
        className={`font-poster mt-3 h-7 text-[1.35rem] leading-none text-gold-deep transition-opacity duration-500 ${summary ? "opacity-100" : "opacity-0"}`}
      >
        {summary}
      </p>
    </div>
  );
}
