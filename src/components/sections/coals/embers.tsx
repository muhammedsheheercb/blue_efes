import type { CSSProperties } from "react";

/** [left %, size px, duration s, delay s, drift px] */
const EMBERS: readonly (readonly [number, number, number, number, number])[] = [
  [6, 3, 11, 0, 24],
  [15, 4, 9, 3, -18],
  [24, 3, 13, 6, 30],
  [33, 5, 10, 1, -26],
  [42, 3, 12, 8, 18],
  [51, 4, 9, 4, -22],
  [60, 3, 14, 2, 28],
  [69, 5, 10, 7, -16],
  [78, 3, 12, 5, 22],
  [87, 4, 11, 9, -28],
  [95, 3, 13, 2, 14],
];

export function CoalsHeat() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div className="absolute inset-x-0 bottom-0 h-[62%] bg-linear-to-t from-[#3a1606]/70 via-[#2a1208]/25 to-transparent" />
      <span
        className="heat-blob bg-ember"
        style={
          {
            left: "-6%",
            bottom: "-22%",
            width: "46%",
            height: "48%",
            "--dur": "5.5s",
          } as CSSProperties
        }
      />
      <span
        className="heat-blob bg-gold"
        style={
          {
            left: "30%",
            bottom: "-28%",
            width: "40%",
            height: "44%",
            "--dur": "7s",
            "--delay": "1.2s",
          } as CSSProperties
        }
      />
      <span
        className="heat-blob bg-chili"
        style={
          {
            right: "-8%",
            bottom: "-24%",
            width: "44%",
            height: "50%",
            "--dur": "6.2s",
            "--delay": "0.6s",
          } as CSSProperties
        }
      />
      {EMBERS.map(([left, size, dur, delay, dx], i) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: static ember table
          key={i}
          className="ember"
          style={
            {
              left: `${left}%`,
              "--size": `${size}px`,
              "--dur": `${dur}s`,
              "--delay": `${delay}s`,
              "--dx": `${dx}px`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
