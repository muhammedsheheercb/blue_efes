"use client";

import { useReducedMotion } from "framer-motion";
import { type ReactNode, useEffect, useRef } from "react";
import { scrollPower } from "@/lib/velocity";

interface MarqueeProps {
  children: ReactNode;
  duration?: number;
  reverse?: boolean;
  className?: string;
  /** Speed up with scroll velocity. */
  reactive?: boolean;
}

export function Marquee({
  children,
  duration = 42,
  reverse = false,
  className,
  reactive = true,
}: MarqueeProps) {
  const reduced = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    const copy = copyRef.current;
    if (!track || !copy || reduced) return;
    let width = copy.offsetWidth;
    const ro = new ResizeObserver(() => {
      width = copy.offsetWidth;
    });
    ro.observe(copy);
    let offset = 0;
    let speed = 1;
    let frame = 0;
    let last = performance.now();
    let paused = false;
    const pause = () => {
      paused = true;
    };
    const resume = () => {
      paused = false;
    };
    track.addEventListener("pointerenter", pause);
    track.addEventListener("pointerleave", resume);
    const dir = reverse ? -1 : 1;
    const tick = (now: number) => {
      const dt = Math.min(50, now - last) / 1000;
      last = now;
      if (!paused && width > 0) {
        const target = reactive ? 1 + Math.abs(scrollPower.get()) * 0.6 : 1;
        speed += (target - speed) * Math.min(1, 4 * dt);
        offset += (width / duration) * speed * dt * dir;
        offset = ((offset % width) + width) % width;
        track.style.transform = `translate3d(${-offset}px, 0, 0)`;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      track.removeEventListener("pointerenter", pause);
      track.removeEventListener("pointerleave", resume);
    };
  }, [reduced, reactive, duration, reverse]);

  return (
    <div className={`overflow-hidden ${className ?? ""}`} aria-hidden>
      <div ref={trackRef} className="flex w-max will-change-transform">
        <div ref={copyRef} className="flex shrink-0 items-center">
          {children}
        </div>
        <div className="flex shrink-0 items-center">{children}</div>
      </div>
    </div>
  );
}
