import type { DayHours, Restaurant, Weekday } from "@/data/site";

/** Weekday keys indexed by `Date#getUTCDay()`. */
const DAY_KEYS: readonly Weekday[] = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
];

export const EASE = [0.16, 1, 0.3, 1] as const;

export const STEPS = ["when", "who"] as const;
export type Step = (typeof STEPS)[number];

/** "Now" at the restaurant: its local calendar date and minutes past midnight. */
export interface LocalNow {
  date: string;
  minutes: number;
}

export interface Slot {
  /** Submitted value; slots past midnight carry a "+1" suffix. */
  value: string;
  label: string;
  minutes: number;
}

const toMinutes = (hhmm: string): number => {
  const [h, m] = hhmm.split(":").map(Number);
  return 60 * h + m;
};

const toClock = (minutes: number): string =>
  `${String(Math.floor(minutes / 60) % 24).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

/** ISO date (YYYY-MM-DD) shifted by `days`. */
export function addDays(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/** ISO date (YYYY-MM-DD) shifted by `months`. */
export function addMonths(iso: string, months: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + months, d)).toISOString().slice(0, 10);
}

/** Opening hours for the weekday of an ISO date. */
export const hoursFor = (
  restaurant: Restaurant,
  iso: string,
): DayHours | null =>
  restaurant.opening_hours?.[
    DAY_KEYS[new Date(`${iso}T12:00:00Z`).getUTCDay()]
  ] ?? null;

/**
 * Half-hourly slots for a day, from opening until 30 minutes before close.
 * Today's slots start 90 minutes from now.
 */
export function slotsFor(
  restaurant: Restaurant,
  iso: string,
  now: LocalNow,
): Slot[] {
  const hours = hoursFor(restaurant, iso);
  if (!hours || hours.closed || !hours.open || !hours.close) return [];
  const open = toMinutes(hours.open);
  let close = toMinutes(hours.close);
  if (close <= open) close += 1440;
  const earliest = iso === now.date ? now.minutes + 90 : 0;
  const slots: Slot[] = [];
  for (let m = open; m <= close - 30; m += 30) {
    if (m < earliest) continue;
    const label = toClock(m);
    slots.push({ value: m >= 1440 ? `${label}+1` : label, label, minutes: m });
  }
  return slots;
}

export type SlotGroupKey = "lunch" | "afternoon" | "evening" | "late";

export const SLOT_GROUPS: readonly { key: SlotGroupKey; until: number }[] = [
  { key: "lunch", until: 900 },
  { key: "afternoon", until: 1050 },
  { key: "evening", until: 1440 },
  { key: "late", until: Number.POSITIVE_INFINITY },
];

/** DOM id for a day / time radio. */
export const radioId = (prefix: string, value: string): string =>
  `${prefix}-${value.replace(/[^0-9a-z]/gi, "")}${value.endsWith("+1") ? "n" : ""}`;

/** Focus ring for the visually-hidden radio's label. */
export const PEER_RING =
  "peer-focus-visible:ring-2 peer-focus-visible:ring-gold peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-navy-deep";

export const FIELD =
  "focus-rule field-dark border-0 border-b-2 border-paper/20 bg-transparent px-0 pb-2 pt-1 text-[1.2rem] text-paper caret-gold transition-colors placeholder:text-paper/30 hover:border-paper/40 focus:border-gold aria-invalid:border-[#ff9f8a]";

export const FIELD_FULL = `mt-1 w-full ${FIELD}`;

/** The restaurant's local date and time for `now`. */
export function localNow(now: Date, timeZone: string): LocalNow {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(now);
  const part = (type: string) =>
    parts.find((p) => p.type === type)?.value ?? "";
  return {
    date: `${part("year")}-${part("month")}-${part("day")}`,
    minutes: 60 * Number(part("hour")) + Number(part("minute")),
  };
}
