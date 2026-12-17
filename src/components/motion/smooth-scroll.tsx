"use client";

import { useReducedMotion } from "framer-motion";
import Lenis from "lenis";
import { useEffect } from "react";
import { publishVelocity, scrollVelocity } from "@/lib/velocity";

export function SmoothScroll() {
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) {
      publishVelocity(0);
      return;
    }
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)),
      touchMultiplier: 1.6,
    });
    lenis.on("scroll", ({ velocity }: Lenis) => publishVelocity(velocity));
    let frame = 0;
    let parity = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      parity = (parity + 1) % 2;
      if (!parity) publishVelocity(0.86 * scrollVelocity.get());
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented) return;
      const target = event.target as Element | null;
      const link = target?.closest?.('a[href^="#"]');
      if (!link) return;
      const href = link.getAttribute("href");
      if (!href || href === "#") return;
      const el = document.getElementById(decodeURIComponent(href.slice(1)));
      if (!el) return;
      event.preventDefault();
      const margin =
        Number.parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
      lenis.scrollTo(el, { offset: margin ? 0 : -20 });
      history.replaceState(null, "", href);
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      cancelAnimationFrame(frame);
      lenis.destroy();
    };
  }, [reduced]);
  return null;
}
