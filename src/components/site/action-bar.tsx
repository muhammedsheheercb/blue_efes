"use client";

import { useEffect, useState } from "react";
import type { SiteData } from "@/data/site";
import { MenuCardIcon, PhoneIcon } from "./icons";
import { SiteLink } from "./site-link";

const ROUND =
  "flex size-12 shrink-0 items-center justify-center rounded-full border border-white/15 text-paper transition-colors hover:bg-white/10";
const TIGHT = "min-w-0 whitespace-nowrap px-2! max-[359px]:text-[0.84rem]";

function isField(target: EventTarget | null) {
  return (
    target instanceof HTMLElement && target.matches("input, textarea, select")
  );
}

/** Mobile quick-links bar that appears after the hero. */
export function ActionBar({
  data,
  onMenu = false,
}: {
  data: SiteData;
  onMenu?: boolean;
}) {
  const order = data.links.order;
  const phone = data.links.phoneHref;
  const [past, setPast] = useState(false);
  const [covered, setCovered] = useState(false);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    const onScroll = () => setPast(window.scrollY > 0.55 * window.innerHeight);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const visible = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      setCovered(visible.size > 0);
    });
    for (const el of [
      document.getElementById("book"),
      document.querySelector("footer"),
    ]) {
      if (el) io.observe(el);
    }
    const onIn = (e: FocusEvent) => isField(e.target) && setTyping(true);
    const onOut = (e: FocusEvent) => isField(e.target) && setTyping(false);
    document.addEventListener("focusin", onIn);
    document.addEventListener("focusout", onOut);
    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
      document.removeEventListener("focusin", onIn);
      document.removeEventListener("focusout", onOut);
    };
  }, []);

  const shown = past && !covered && !typing;
  return (
    <div
      inert={!shown}
      className={`pb-safe fixed inset-x-0 bottom-0 z-40 px-3 transition-[translate,opacity] duration-500 ease-out-expo md:hidden ${shown ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-[130%] opacity-0"}`}
    >
      <nav
        aria-label="Quick links"
        className="mx-auto flex max-w-md items-center gap-1.5 rounded-full border border-white/10 bg-navy-deep/90 p-1.5 shadow-[0_18px_40px_-12px_rgba(6,10,24,0.7)] backdrop-blur-xl"
      >
        {onMenu ? null : order ? (
          <SiteLink href="/menu" aria-label="Menu" className={ROUND}>
            <MenuCardIcon className="size-5" />
          </SiteLink>
        ) : (
          <SiteLink
            href="/menu"
            className={`pill min-h-12 flex-1 text-paper hover:bg-white/10 ${TIGHT}`}
          >
            Menu
          </SiteLink>
        )}
        {order ? (
          <SiteLink
            href={order}
            className={`pill min-h-12 flex-1 border border-white/25 text-paper hover:bg-white/10 ${TIGHT}`}
          >
            <span>
              Order<span className="max-[359px]:hidden"> online</span>
            </span>
          </SiteLink>
        ) : null}
        <SiteLink
          href="#book"
          className={`pill pill-gold min-h-12 flex-1 ${TIGHT}`}
        >
          Book a table
        </SiteLink>
        {phone ? (
          <a href={phone} aria-label="Call the restaurant" className={ROUND}>
            <PhoneIcon />
          </a>
        ) : null}
      </nav>
    </div>
  );
}
