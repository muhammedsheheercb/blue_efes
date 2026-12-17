import type { HoursException, Restaurant, Weekday } from "@/data/site";

export const WEEKDAYS: Weekday[] = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];

const MINUTES_PER_DAY = 1440;

function toMinutes(value: string | null | undefined): number | null {
  const match = value ? /^(\d{1,2}):(\d{2})/.exec(value.trim()) : null;
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  return h > 23 || m > 59 ? null : 60 * h + m;
}

function formatTime(value: string, locale: string): string | null {
  const minutes = toMinutes(value);
  if (minutes === null) return null;
  const date = new Date(
    Date.UTC(2000, 0, 1, Math.floor(minutes / 60), minutes % 60),
  );
  try {
    return new Intl.DateTimeFormat(locale, {
      hour: "numeric",
      minute: "2-digit",
      timeZone: "UTC",
    }).format(date);
  } catch {
    return value;
  }
}

function clock(minutes: number): string {
  const t = ((minutes % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
}

export interface ZonedNow {
  weekday: Weekday;
  minutes: number;
  date: string;
}

export function nowInZone(timezone: string, now = new Date()): ZonedNow {
  const opts: Intl.DateTimeFormatOptions = {
    weekday: "long",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  };
  let parts: Intl.DateTimeFormatPart[];
  let date: string;
  try {
    parts = new Intl.DateTimeFormat("en-GB", {
      ...opts,
      timeZone: timezone,
    }).formatToParts(now);
    date = new Intl.DateTimeFormat("en-CA", { timeZone: timezone }).format(now);
  } catch {
    parts = new Intl.DateTimeFormat("en-GB", opts).formatToParts(now);
    date = now.toISOString().slice(0, 10);
  }
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "";
  const weekday = get("weekday").toLowerCase() as Weekday;
  return {
    weekday: WEEKDAYS.includes(weekday) ? weekday : "monday",
    minutes: (Number(get("hour")) % 24) * 60 + Number(get("minute")),
    date,
  };
}

export type OpenState =
  | { state: "unknown" }
  | { state: "open" | "closing-soon"; until: string | null }
  | { state: "closed"; next: { weekday: Weekday; time: string | null } | null };

function normaliseExceptions(list: HoursException[]): HoursException[] {
  return list
    .filter((e) => /^\d{4}-\d{2}-\d{2}$/.test(e.date))
    .map((e) => {
      const invalid = toMinutes(e.from) === null || toMinutes(e.to) === null;
      return {
        date: e.date,
        from: invalid ? null : e.from,
        to: invalid ? null : e.to,
        note: e.note,
      };
    })
    .sort(
      (a, b) =>
        a.date.localeCompare(b.date) ||
        (a.from ?? "").localeCompare(b.from ?? ""),
    );
}

/** Port of the reference site's opening-state calculation. */
export function openState(restaurant: Restaurant, now = new Date()): OpenState {
  const hours = restaurant.opening_hours;
  if (!hours) return { state: "unknown" };
  const exceptions = normaliseExceptions(restaurant.hours_exceptions);
  const { weekday, minutes, date } = nowInZone(restaurant.timezone, now);
  const todayIndex = WEEKDAYS.indexOf(weekday);
  const dayAt = (offset: number) =>
    hours[WEEKDAYS[(((todayIndex + offset) % 7) + 7) % 7]];

  const isOpenAt = (absolute: number): boolean => {
    const dayOffset = Math.floor(absolute / MINUTES_PER_DAY);
    const minute = absolute - MINUTES_PER_DAY * dayOffset;
    const inHours = (() => {
      const day = dayAt(dayOffset);
      if (day && !day.closed) {
        const o = toMinutes(day.open);
        const c = toMinutes(day.close);
        if (
          o !== null &&
          c !== null &&
          (c <= o ? minute >= o : minute >= o && minute < c)
        )
          return true;
      }
      const prev = dayAt(dayOffset - 1);
      if (prev && !prev.closed) {
        const o = toMinutes(prev.open);
        const c = toMinutes(prev.close);
        if (o !== null && c !== null && c <= o && minute < c) return true;
      }
      return false;
    })();
    if (!inHours) return false;
    const d = new Date(`${date}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + dayOffset);
    const iso = d.toISOString().slice(0, 10);
    return !exceptions.some((e) => {
      if (e.date !== iso) return false;
      const f = toMinutes(e.from);
      const t = toMinutes(e.to);
      const range =
        f === null || t === null
          ? { from: 0, to: MINUTES_PER_DAY }
          : { from: f, to: t <= f ? MINUTES_PER_DAY : t };
      return minute >= range.from && minute < range.to;
    });
  };

  if (isOpenAt(minutes)) {
    for (let t = minutes + 1; t <= minutes + MINUTES_PER_DAY; t += 1) {
      if (isOpenAt(t)) continue;
      const until = formatTime(clock(t), restaurant.locale);
      return t - minutes <= 45
        ? { state: "closing-soon", until }
        : { state: "open", until };
    }
    return { state: "open", until: null };
  }
  for (let t = minutes + 1; t < 7 * MINUTES_PER_DAY; t += 1) {
    if (!isOpenAt(t)) continue;
    const day = Math.floor(t / MINUTES_PER_DAY);
    return {
      state: "closed",
      next: {
        weekday: WEEKDAYS[(((todayIndex + day) % 7) + 7) % 7],
        time: formatTime(clock(t - MINUTES_PER_DAY * day), restaurant.locale),
      },
    };
  }
  return { state: "closed", next: null };
}

export function weekdayLabel(
  weekday: Weekday,
  locale: string,
  style: "long" | "short" | "narrow" = "long",
): string {
  const d = new Date(Date.UTC(2024, 0, 1 + WEEKDAYS.indexOf(weekday)));
  try {
    return new Intl.DateTimeFormat(locale, {
      weekday: style,
      timeZone: "UTC",
    }).format(d);
  } catch {
    return weekday;
  }
}
