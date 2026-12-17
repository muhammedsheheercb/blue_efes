"use client";

import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import type { SiteData } from "@/data/site";
import { BagIcon, MenuCardIcon, TableIcon } from "./icons";
import { SiteLink } from "./site-link";
import { Wordmark } from "./wordmark";

const LINKS = [
  { label: "Story", href: "#story" },
  { label: "Menu", href: "/menu" },
  { label: "Visit", href: "#ways" },
  { label: "Book", href: "#book" },
] as const;

const CHIP =
  "inline-flex min-h-11 min-w-0 items-center gap-2 rounded-full py-1.5 pl-3 pr-4 text-left text-[0.92rem] font-semibold leading-none shadow-sm transition-transform duration-150 active:scale-95 max-[359px]:gap-1.5 max-[359px]:pl-2.5 max-[359px]:pr-3 max-[359px]:text-[0.76rem]";

export const BAR_HEIGHT = "h-[3.85rem] sm:h-[4.4rem] md:h-[5.6rem]";

function subscribe(notify: () => void) {
  window.addEventListener("scroll", notify, { passive: true });
  return () => window.removeEventListener("scroll", notify);
}

let lastY = 0;
let hidden = false;
/** Hide the bar while scrolling down past 120px; show it on the way up. */
function hiddenSnapshot() {
  const y = window.scrollY;
  const delta = y - lastY;
  if (Math.abs(delta) > 4) {
    hidden = delta > 0 && y > 120;
    lastY = y;
  }
  if (y <= 120) hidden = false;
  return hidden;
}

export function Nav({ data }: { data: SiteData }) {
  const order = data.links.order;
  const pathname = usePathname();
  const path = pathname === "/index" ? "/" : pathname;
  const home = path === "/";
  const scrolled = useSyncExternalStore(
    subscribe,
    () => window.scrollY > 40,
    () => false,
  );
  const tucked = useSyncExternalStore(subscribe, hiddenSnapshot, () => false);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 gutter transition-[padding,translate,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] focus-within:translate-y-0 focus-within:opacity-100 ${scrolled ? "pt-2" : "pt-3 md:pt-4"} ${home && tucked ? "-translate-y-[140%] opacity-0" : "translate-y-0 opacity-100"}`}
    >
      <span
        aria-hidden
        className={`pointer-events-none absolute inset-x-0 top-0 border-b border-white/[0.08] bg-navy-deep/90 backdrop-blur-xl transition-opacity duration-500 ${BAR_HEIGHT} ${!home && scrolled ? "opacity-100" : "opacity-0"}`}
      />
      <nav
        aria-label="Primary"
        className={`relative mx-auto flex max-w-7xl items-center justify-between gap-2 transition-[min-height] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${scrolled ? "max-md:min-h-[3.3rem] sm:max-md:min-h-[3.9rem]" : "max-md:min-h-[4.25rem] sm:max-md:min-h-[5rem]"}`}
      >
        <div className="hidden min-h-12 items-center gap-1 rounded-full bg-white px-2 shadow-sm md:flex">
          <ul className="flex items-center gap-0.5">
            {LINKS.map((link) => {
              const active = link.href === path;
              return (
                <li key={link.href}>
                  <SiteLink
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex min-h-10 items-center rounded-full px-3 text-[0.9rem] font-medium transition-colors ${active ? "bg-navy text-paper" : "text-ink/80 hover:bg-paper hover:text-ink"}`}
                  >
                    {link.label}
                  </SiteLink>
                </li>
              );
            })}
          </ul>
        </div>

        {order ? (
          <SiteLink
            href={order}
            className={`${CHIP} max-w-[calc(50%-3.6rem)] bg-white text-ink md:hidden`}
          >
            <BagIcon />
            <span className="whitespace-nowrap">
              Order<span className="hidden min-[440px]:inline"> online</span>
            </span>
          </SiteLink>
        ) : (
          <SiteLink
            href="/menu"
            className={`${CHIP} max-w-[calc(50%-3.6rem)] bg-white text-ink md:hidden`}
          >
            <MenuCardIcon />
            <span className="whitespace-nowrap">Menu</span>
          </SiteLink>
        )}

        <SiteLink
          href={home ? "#top" : "/"}
          aria-label={home ? "Blue Efes, back to top" : "Blue Efes, home"}
          className={`absolute left-1/2 top-0 -translate-x-1/2 origin-top transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${scrolled ? "scale-[0.78]" : "scale-100"}`}
        >
          <Wordmark
            size="nav"
            priority
            className="drop-shadow-[0_6px_14px_rgba(6,8,14,0.35)]"
          />
        </SiteLink>

        <div className="flex items-center justify-end gap-2 max-md:max-w-[calc(50%-3.6rem)]">
          {order ? (
            <SiteLink
              href={order}
              className="pill pill-gold hidden shadow-sm md:inline-flex"
            >
              Order Online
            </SiteLink>
          ) : null}
          <SiteLink
            href="#book"
            className={`${CHIP} max-w-full bg-gold text-ink md:hidden`}
          >
            <TableIcon />
            <span className="whitespace-nowrap">
              Book<span className="hidden min-[440px]:inline"> a Table</span>
            </span>
          </SiteLink>
          <SiteLink
            href="#book"
            className="pill hidden border-[1.5px] border-ink/15 bg-white text-ink shadow-sm hover:bg-white md:inline-flex"
          >
            Book a Table
          </SiteLink>
        </div>
      </nav>
    </header>
  );
}
