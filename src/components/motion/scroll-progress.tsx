"use client";

import { motion, useScroll, useSpring } from "framer-motion";

export function ScrollProgress({
  className = "bg-navy",
}: {
  className?: string;
}) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 40,
    mass: 0.3,
  });
  return (
    <motion.div
      style={{ scaleX }}
      className={`fixed inset-x-0 top-0 z-70 h-[2px] origin-left ${className}`}
      aria-hidden
    />
  );
}
