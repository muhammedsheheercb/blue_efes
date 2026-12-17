/**
 * Local destinations for links that, on the reference site, lead to
 * functionality outside this project's scope (menu, online ordering, table
 * booking, reservations). Each of these routes renders the 404 page.
 */
export const ROUTES = {
  menu: "/menu",
  order: "/order-online",
  book: "/table-booking",
  reservation: "/reservation",
} as const;

/** Reference menu links carry a section anchor; keep it on the local route. */
export function menuHref(anchor?: string): string {
  return anchor ? `${ROUTES.menu}#${anchor}` : ROUTES.menu;
}

const ORDER_URL = /swiftt\.ai\/order/;
const BOOK_URL = /swiftt\.ai\/book/;

/** In-page anchor of the homepage "Book a table" section. */
export const BOOK_ANCHOR = "#book";

/**
 * Maps a reference-site href onto this app: every "Book" / "Book a table"
 * link scrolls to the homepage booking section, and the external ordering
 * service resolves to its local (404) route.
 */
export function resolveHref(href: string): string {
  if (ORDER_URL.test(href)) return ROUTES.order;
  if (BOOK_URL.test(href)) return BOOK_ANCHOR;
  return href;
}
