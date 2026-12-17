"use client";

import {
  type MotionValue,
  motion,
  useMotionTemplate,
  useTransform,
} from "framer-motion";

interface GiantLetterProps {
  ch: string;
  index: number;
  total: number;
  fill: MotionValue<number>;
  still: boolean;
}

/** One outlined letter whose gold fill wipes in left-to-right with `fill`. */
function GiantLetter({ ch, index, total, fill, still }: GiantLetterProps) {
  const right = useTransform(
    fill,
    (v) => `${(1 - Math.min(1, Math.max(0, v * total - index))) * 100}%`,
  );
  const clipPath = useMotionTemplate`inset(0 ${right} 0 0)`;
  const glyph = ch === " " ? " " : ch;
  return (
    <span className="relative inline-block transition-transform duration-500 ease-out-expo hover:-translate-y-[0.07em]">
      <span
        style={{
          color: "transparent",
          WebkitTextStroke: "1.5px rgb(242 205 109 / 0.45)",
        }}
      >
        {glyph}
      </span>
      <motion.span
        className="absolute inset-0 text-gold"
        style={still ? undefined : { clipPath }}
      >
        {glyph}
      </motion.span>
    </span>
  );
}

interface GiantNameProps {
  name: string;
  fill: MotionValue<number>;
  y: MotionValue<number>;
  still: boolean;
}

/** The giant outlined restaurant name sitting on the bottom edge of the footer. */
export function GiantName({ name, fill, y, still }: GiantNameProps) {
  return (
    <motion.div
      aria-hidden
      style={still ? undefined : { y }}
      className="relative mt-6 select-none px-[clamp(0.5rem,2vw,1.5rem)]"
    >
      <div
        className="font-poster flex justify-between text-[clamp(4rem,19.5vw,21rem)] leading-[0.8]"
        style={{ marginBottom: "-0.06em" }}
      >
        {name.split("").map((ch, i, all) => (
          <GiantLetter
            // biome-ignore lint/suspicious/noArrayIndexKey: letters repeat; position is the identity
            key={i}
            ch={ch}
            index={i}
            total={all.length}
            fill={fill}
            still={still}
          />
        ))}
      </div>
    </motion.div>
  );
}
