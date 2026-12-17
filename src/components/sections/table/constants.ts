import type { CSSProperties } from "react";
import type { Dish, MenuSection } from "@/data/site";

export interface Spot {
  x: number;
  y: number;
}

export interface PlateSlot extends Spot {
  d: number;
  r: number;
}

export interface WideSlot extends PlateSlot {
  card: { x: number; y: number; r: number };
}

export interface CandleSpot extends Spot {
  dur: number;
  delay: number;
}

export interface Pick {
  dish: Dish;
  label: string;
}

/** Menu sections that are drinks never go on the table (`eL`). */
export const DRINK_PATTERN =
  /drink|beverage|wine|spirit|beer|cocktail|shot|shake|içecek|icecek/i;

/**
 * Plate slots on the wide tabletop (`eR`). Local copy of the same constant the
 * reference shares with the Statement section.
 */
export const TABLE_SLOTS: WideSlot[] = [
  { x: 20, y: 20, d: 18, r: -8, card: { x: 20, y: 42.5, r: -2 } },
  { x: 50, y: 19.5, d: 17, r: 6, card: { x: 50, y: 42, r: 1.5 } },
  { x: 80, y: 21, d: 18.5, r: -4, card: { x: 80, y: 42.5, r: -1 } },
  { x: 21, y: 79.5, d: 18.5, r: 5, card: { x: 21, y: 57, r: 1.5 } },
  { x: 51, y: 80.5, d: 17.5, r: -7, card: { x: 51, y: 57.5, r: -2 } },
  { x: 80.5, y: 79, d: 17, r: 9, card: { x: 80.5, y: 57, r: 2 } },
];

/** Tea glasses on the wide table (`eA`). */
export const TEA_SPOTS: Spot[] = [
  { x: 35.5, y: 49.5 },
  { x: 65.5, y: 49.5 },
  { x: 8, y: 49.5 },
  { x: 92, y: 49.5 },
];

/** Candles on the wide table (`eE`). */
export const CANDLE_SPOTS: CandleSpot[] = [
  { x: 50, y: 49.5, dur: 2.4, delay: 0 },
  { x: 21.5, y: 49.5, dur: 3.1, delay: 0.7 },
  { x: 79.5, y: 49.5, dur: 2.8, delay: 1.3 },
];

/** Cutlery on the wide table (`eI`). */
export const CUTLERY_SPOTS: (Spot & { r: number })[] = [
  { x: 4.2, y: 22, r: -5 },
  { x: 95.8, y: 78, r: 176 },
];

/** Tabletop aspect ratio (`eG`). */
export const TABLE_RATIO = 1800 / 1060;

/** Plate slots on the narrow (portrait) table (`eJ`). */
export const NARROW_SLOTS: PlateSlot[] = [
  { x: 22, y: 18, d: 31, r: -8 },
  { x: 78, y: 19, d: 30, r: 6 },
  { x: 23, y: 50, d: 30, r: 5 },
  { x: 77, y: 50.5, d: 31, r: -7 },
  { x: 22.5, y: 82, d: 30.5, r: 9 },
  { x: 78, y: 81.5, d: 30, r: -4 },
];

/** Candles on the narrow table (`eQ`). */
export const NARROW_CANDLES: CandleSpot[] = [
  { x: 50, y: 18.5, dur: 2.4, delay: 0 },
  { x: 50, y: 50, dur: 3.1, delay: 0.7 },
  { x: 50, y: 81.5, dur: 2.8, delay: 1.3 },
];

/** Tea glasses on the narrow table (`e0`). */
export const NARROW_TEA: Spot[] = [
  { x: 50, y: 34 },
  { x: 50, y: 66 },
  { x: 50, y: 5.5 },
  { x: 50, y: 94.5 },
];

/** Scroll window in which the narrow table rises into place (`e1`). */
export const NARROW_RISE: [number, number] = [0.05, 0.2];

/** Absolutely-positioned square-ish box centred on a spot (`eP`). */
export const spotStyle = (
  spot: Spot,
  size: number,
  ratio = 1,
): CSSProperties => ({
  left: `${spot.x}%`,
  top: `${spot.y}%`,
  width: `${size}%`,
  aspectRatio: `${1 / ratio}`,
  marginLeft: `${-size / 2}%`,
  marginTop: `${(-size * ratio) / 2}%`,
});

/** Round-robin dish picker across food sections, photos first. */
export function pickDishes(menu: MenuSection[], count: number): Pick[] {
  const food = menu.filter((section) => !DRINK_PATTERN.test(section.title));
  const sections = (food.length ? food : menu).map((section) => ({
    label: section.kicker ?? section.title,
    items: [
      ...section.items,
      ...section.groups.flatMap((group) => group.items),
    ],
  }));
  const seen = new Set<string>();
  const picks: Pick[] = [];
  const add = (dish: Dish, label: string) => {
    if (seen.has(dish.id) || picks.length >= count) return;
    seen.add(dish.id);
    picks.push({ dish, label });
  };
  for (const section of sections) {
    section.items = [
      ...section.items.filter((dish) => dish.photo),
      ...section.items.filter((dish) => !dish.photo),
    ];
  }
  for (let round = 0; picks.length < count; round++) {
    const rows = sections.filter((section) => section.items[round]);
    if (!rows.length) break;
    for (const section of rows) add(section.items[round], section.label);
  }
  return picks;
}
