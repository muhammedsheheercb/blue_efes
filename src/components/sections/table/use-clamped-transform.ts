"use client";

import { type MotionValue, useTransform } from "framer-motion";

/**
 * `useTransform` with the input range clamped to 0..1 and padded so the
 * first/last output values hold at both ends of scroll progress (`eK`).
 */
export function useClampedTransform<T extends number | string>(
  value: MotionValue<number>,
  input: number[],
  output: T[],
): MotionValue<T> {
  const range = input.map((v) => Math.min(1, Math.max(0, v)));
  const values = [...output];
  if (range[0] > 0) {
    range.unshift(0);
    values.unshift(values[0]);
  }
  if (range[range.length - 1] < 1) {
    range.push(1);
    values.push(values[values.length - 1]);
  }
  return useTransform(value, range, values);
}
