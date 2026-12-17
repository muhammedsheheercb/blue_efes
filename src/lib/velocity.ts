import { motionValue } from "framer-motion";

/** Raw Lenis scroll velocity, shared across the page. */
export const scrollVelocity = motionValue(0);
/** Velocity normalised to [-1, 1]. */
export const scrollPower = motionValue(0);
/** Last scroll direction: 1 down, -1 up. */
export const scrollDirection = motionValue(1);

export function publishVelocity(v: number) {
  scrollVelocity.set(v);
  scrollPower.set(Math.max(-1, Math.min(1, v / 160)));
  if (Math.abs(v) > 0.5) scrollDirection.set(v > 0 ? 1 : -1);
}
