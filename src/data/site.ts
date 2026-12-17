import { BOOK_ANCHOR, ROUTES } from "@/lib/routes";
import raw from "./site.json";

export type Weekday =
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday";

export interface DayHours {
  closed: boolean;
  open: string;
  close: string;
}

export interface HoursException {
  date: string;
  from: string | null;
  to: string | null;
  note: string | null;
}

export interface Restaurant {
  name: string;
  slug: string;
  currency: string;
  locale: string;
  timezone: string;
  phone: string;
  email: string | null;
  address: string;
  about: string | null;
  opening_hours: Record<Weekday, DayHours>;
  hours_exceptions: HoursException[];
  booking_blackouts: unknown[];
  status: string;
}

export interface Dish {
  id: string;
  name: string;
  note: string | null;
  priceLabel: string | null;
  available: boolean;
  photo: string | null;
}

export interface MenuGroup {
  id: string;
  title: string;
  blurb: string | null;
  items: Dish[];
}

export interface MenuSection {
  id: string;
  title: string;
  kicker: string | null;
  blurb: string | null;
  items: Dish[];
  groups: MenuGroup[];
  count: number;
}

export interface Chapter {
  numeral: string;
  id: string;
  title: string;
  subtitle: string;
  body: string;
  image: string;
  accent: string;
  price: string;
  menuAnchor: string;
}

export interface RailDish {
  id: string;
  name: string;
  price: string;
  note: string | null;
  photo: string | null;
  available: boolean;
}

export interface GroupSummary {
  id: string;
  title: string;
  kicker: string | null;
  desc: string | null;
  image: string;
  price: string | null;
  count: number;
}

export interface HoursRow {
  weekday: Weekday;
  label: string;
  short: string;
  value: string;
  closed: boolean;
  today: boolean;
}

export interface SiteData {
  restaurant: Restaurant;
  addressLines: string[];
  area: string;
  menu: MenuSection[];
  chapters: Chapter[];
  rail: RailDish[];
  groups: GroupSummary[];
  hours: { rows: HoursRow[]; strip: string; line: string };
  links: {
    order: string;
    book: string;
    maps: string;
    mapEmbed: string;
    phoneHref: string;
    emailHref: string;
  };
  stats: {
    sections: number;
    dishes: number;
    withPhotos: number;
    withModels: number;
  };
}

/**
 * Snapshot of the data the reference site renders its homepage from
 * (restaurant details, opening hours, menu sections and dishes).
 */
const snapshot = raw as unknown as SiteData;

/**
 * Ordering is out of scope: its link points at a local route that renders the
 * 404 page. Booking links scroll to the homepage "Book a table" section.
 */
export const site: SiteData = {
  ...snapshot,
  links: { ...snapshot.links, order: ROUTES.order, book: BOOK_ANCHOR },
};
