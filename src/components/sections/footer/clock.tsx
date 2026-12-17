"use client";

import { FOOTER } from "@/content/copy";
import { useNow } from "@/hooks/use-now";

interface FooterClockProps {
  timezone: string;
  locale: string;
  name: string;
}

/** Live "Right now at <name>" clock, ticking every second in the venue's zone. */
export function FooterClock({ timezone, locale, name }: FooterClockProps) {
  const now = useNow(1000);
  let time = "--:--:--";
  if (now) {
    try {
      time = new Intl.DateTimeFormat(locale, {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: "h23",
        timeZone: timezone,
      }).format(now);
    } catch {
      time = new Intl.DateTimeFormat(locale, {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: "h23",
      }).format(now);
    }
  }
  return (
    <div>
      <p className="label text-paper/55">
        {FOOTER.clock} {name}
      </p>
      <p
        className="font-poster mt-2 text-[clamp(2.4rem,4.4vw,4rem)] tabular-nums text-paper"
        aria-live="off"
      >
        {time}
      </p>
    </div>
  );
}
