"use client";

import { type MotionValue, useTransform } from "framer-motion";

/**
 * `useTransform` whose input stops are clamped to 0..1 and padded so the
 * output holds its first/last value outside the given range.
 */
export function useClampedTransform<T extends number | string>(
  value: MotionValue<number>,
  input: number[],
  output: T[],
): MotionValue<T> {
  const stops = input.map((n) => Math.min(1, Math.max(0, n)));
  const values = [...output];
  if (stops[0] > 0) {
    stops.unshift(0);
    values.unshift(values[0]);
  }
  if (stops[stops.length - 1] < 1) {
    stops.push(1);
    values.push(values[values.length - 1]);
  }
  return useTransform(value, stops, values);
}
