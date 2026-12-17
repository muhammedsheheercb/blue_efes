"use client";

import type { Restaurant } from "@/data/site";
import { useNow } from "@/hooks/use-now";
import { nowInZone, openState, weekdayLabel } from "@/lib/hours";

interface OpenBadgeProps {
  restaurant: Restaurant;
  className?: string;
}

export function OpenBadge({
  restaurant,
  className = "bg-white text-ink",
}: OpenBadgeProps) {
  const now = useNow();
  if (!now) return null;
  const state = openState(restaurant, now);
  if (state.state === "unknown") return null;

  let text: string;
  if (state.state === "closed") {
    if (state.next) {
      const today = nowInZone(restaurant.timezone, now).weekday;
      const day =
        state.next.weekday === today
          ? "today"
          : weekdayLabel(state.next.weekday, restaurant.locale, "short");
      text = `Closed · opens ${day} ${state.next.time ?? ""}`.trim();
    } else text = "Closed";
  } else {
    text = `${state.state === "open" ? "Open now" : "Closing soon"}${state.until ? ` · until ${state.until}` : ""}`;
  }

  const dot =
    state.state === "open"
      ? "bg-olive"
      : state.state === "closing-soon"
        ? "bg-chili"
        : "bg-current opacity-50";

  return (
    <span
      className={`eyebrow inline-flex min-h-9 items-center gap-2.5 rounded-full px-3.5 shadow-sm ${className}`}
    >
      <span className="relative flex size-1.5 shrink-0">
        {state.state !== "closed" ? (
          <span
            className={`absolute inset-0 animate-ping rounded-full motion-reduce:hidden ${dot}`}
          />
        ) : null}
        <span className={`relative size-1.5 rounded-full ${dot}`} />
      </span>
      {text}
    </span>
  );
}
