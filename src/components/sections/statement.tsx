"use client";

import {
  type MotionValue,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { type CSSProperties, type ReactNode, useId, useRef } from "react";
import { MaybeCoverflow } from "@/components/motion/coverflow";
import { Img } from "@/components/motion/img";
import { SwipeBar } from "@/components/motion/swipe-bar";
import { Temple } from "@/components/site/temple";
import { STATEMENT } from "@/content/copy";
import { useIsWide } from "@/hooks/use-is-wide";

const WORDS = STATEMENT.words.split(/\s+/).filter(Boolean);
const GOLD_WORD = new RegExp(`^(${STATEMENT.gold.join("|")})\\W*$`, "i");
const ACTS = STATEMENT.columns;
const ACT_COUNT = ACTS.length;
type Act = (typeof ACTS)[number];

/**
 * useTransform with the input range clamped to [0, 1] and padded with the
 * first/last output so the value holds outside the given range.
 */
function useClampedTransform<T extends string | number>(
  progress: MotionValue<number>,
  input: readonly number[],
  output: readonly T[],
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
  return useTransform(progress, range, values);
}

// [left %, size px, duration s, delay s, drift px]
const EMBERS: ReadonlyArray<readonly [number, number, number, number, number]> =
  [
    [4, 3, 17, 0, 30],
    [11, 5, 13, 4, -20],
    [19, 3, 19, 9, 45],
    [27, 4, 15, 2, -35],
    [36, 3, 21, 12, 25],
    [44, 5, 14, 6, -15],
    [53, 3, 18, 1, 40],
    [61, 4, 16, 10, -30],
    [69, 3, 20, 5, 20],
    [77, 5, 13, 8, -45],
    [85, 3, 17, 3, 35],
    [93, 4, 22, 11, -25],
  ];

function Embers() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {EMBERS.map(([left, size, dur, delay, dx], i) => (
        <span
          // biome-ignore lint/suspicious/noArrayIndexKey: static list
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

function LitWord({
  progress,
  index,
  children,
}: {
  progress: MotionValue<number>;
  index: number;
  children: ReactNode;
}) {
  const step = 0.8 / WORDS.length;
  const start = 0.04 + step * index;
  const opacity = useClampedTransform(
    progress,
    [start, start + 1.5 * step],
    [0, 1],
  );
  const y = useClampedTransform(
    progress,
    [start, start + 1.5 * step],
    ["0.18em", "0em"],
  );
  return (
    <motion.span className="inline-block" style={{ opacity, y }}>
      {children}
    </motion.span>
  );
}

function StatementWords({
  progress,
  tone,
}: {
  progress: MotionValue<number> | null;
  tone: "ink" | "base";
}) {
  return (
    <>
      {WORDS.map((word, i) => {
        const gold = tone === "ink" && GOLD_WORD.test(word);
        return (
          // biome-ignore lint/suspicious/noArrayIndexKey: static word list
          <span key={i} className={gold ? "text-gold" : undefined}>
            {progress ? (
              <LitWord progress={progress} index={i}>
                {word}
              </LitWord>
            ) : (
              <span className="inline-block">{word}</span>
            )}
            {i < WORDS.length - 1 ? " " : null}
          </span>
        );
      })}
    </>
  );
}

function FloatPhoto({
  progress,
  src,
  alt,
  from,
  to,
  rotate,
  className,
}: {
  progress: MotionValue<number>;
  src: string;
  alt: string;
  from: number;
  to: number;
  rotate: readonly number[];
  className: string;
}) {
  const y = useClampedTransform(progress, [0, 1], [from, to]);
  const r = useClampedTransform(progress, [0, 1], rotate);
  return (
    <motion.div
      aria-hidden
      style={{ y, rotate: r }}
      className={`absolute overflow-hidden border border-paper/15 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.6)] ${className}`}
    >
      <Img src={src} alt={alt} sizes="220px" className="object-cover" />
      <span className="absolute inset-0 bg-ink/15" />
    </motion.div>
  );
}

const RING_TEXT =
  `${[...ACTS.map((a) => a.k), STATEMENT.ringExtra].join(" · ")} · `.toUpperCase();

function Ring({
  progress,
  still,
  className = "",
}: {
  progress: MotionValue<number>;
  still: boolean;
  className?: string;
}) {
  const id = useId();
  const rotate = useClampedTransform(progress, [0, 1], [0, 300]);
  return (
    <motion.div
      aria-hidden
      className={`relative text-gold ${className}`}
      animate={still ? undefined : { rotate: 360 }}
      transition={{ duration: 32, ease: "linear", repeat: Infinity }}
    >
      <motion.svg
        viewBox="0 0 200 200"
        className="size-full"
        style={still ? undefined : { rotate }}
      >
        <defs>
          <path
            id={id}
            d="M100,100 m-82,0 a82,82 0 1,1 164,0 a82,82 0 1,1 -164,0"
          />
        </defs>
        <text
          fill="currentColor"
          fontSize="19"
          fontWeight="900"
          style={{ fontFamily: "var(--font-poster)", letterSpacing: "0.12em" }}
        >
          <textPath href={`#${id}`} textLength="508" lengthAdjust="spacing">
            {RING_TEXT}
          </textPath>
        </text>
      </motion.svg>
      <motion.span
        className="absolute inset-0 flex items-center justify-center"
        animate={still ? undefined : { rotate: -360 }}
        transition={{ duration: 32, ease: "linear", repeat: Infinity }}
      >
        <Temple className="h-[22%]" />
      </motion.span>
    </motion.div>
  );
}

/* ---------- pinned "meal in three acts" (wide screens) ---------- */

const ACT_SPAN = 1 / ACT_COUNT;
const clamp01 = (...values: number[]) =>
  values.map((v) => Math.min(1, Math.max(0, v)));
const CARD_TILT = [-3, 2.5, -1.5];

interface ActProps {
  progress: MotionValue<number>;
  index: number;
  act: Act;
}

function ActWord({ progress, index, act }: ActProps) {
  const start = ACT_SPAN * index;
  const end = start + ACT_SPAN;
  const x = useClampedTransform(progress, clamp01(start - 0.05, end + 0.05), [
    "28%",
    "-34%",
  ]);
  const opacity = useClampedTransform(
    progress,
    clamp01(start - 0.05, start + 0.04, end - 0.05, end + 0.03),
    [index === 0 ? 1 : 0, 1, 1, index === ACT_COUNT - 1 ? 1 : 0],
  );
  return (
    <motion.span
      aria-hidden
      style={{
        x,
        opacity,
        WebkitTextStroke: "1.5px rgb(242 205 109 / 0.32)",
        color: "transparent",
      }}
      className="font-poster absolute left-0 top-1/2 -translate-y-1/2 whitespace-nowrap text-[30vw] leading-none"
    >
      {act.word}
    </motion.span>
  );
}

function ActCard({ progress, index, act }: ActProps) {
  const start = ACT_SPAN * index;
  const end = start + ACT_SPAN;
  const first = index === 0;
  const last = index === ACT_COUNT - 1;
  const tilt = CARD_TILT[index % CARD_TILT.length];
  const y = useClampedTransform(progress, clamp01(start - 0.12, start + 0.05), [
    first ? "0%" : "125%",
    "0%",
  ]);
  const rotate = useClampedTransform(
    progress,
    clamp01(start - 0.12, start + 0.05),
    [first ? tilt : tilt + 14, tilt],
  );
  const scale = useClampedTransform(progress, clamp01(end - 0.12, end + 0.05), [
    1,
    last ? 1 : 0.93,
  ]);
  const shade = useClampedTransform(progress, clamp01(end - 0.12, end + 0.05), [
    0,
    last ? 0 : 0.55,
  ]);
  const imageScale = useClampedTransform(
    progress,
    clamp01(start - 0.1, end + 0.05),
    [1.18, 1.02],
  );
  return (
    <motion.figure
      style={{ y, rotate, scale, zIndex: index + 1 }}
      className="absolute inset-0 overflow-hidden rounded-[2rem] border border-paper/15 bg-navy shadow-[0_50px_90px_-30px_rgba(0,0,0,0.75)]"
    >
      <motion.div style={{ scale: imageScale }} className="absolute inset-0">
        <Img
          src={act.image}
          alt={act.alt}
          sizes="(min-width:1024px) 40vw, 80vw"
          className="object-cover"
        />
      </motion.div>
      <span className="absolute inset-0 bg-linear-to-t from-ink/80 via-ink/10 to-transparent" />
      <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between p-6">
        <span className="font-poster text-[clamp(2rem,3.4vw,3.25rem)] text-paper">
          {act.k}
        </span>
        <span className="label rounded-full bg-gold px-3 py-1.5 text-ink">
          {String(index + 1).padStart(2, "0")}
          {" / "}
          {String(ACT_COUNT).padStart(2, "0")}
        </span>
      </figcaption>
      <motion.span
        aria-hidden
        style={{ opacity: shade }}
        className="absolute inset-0 bg-ink"
      />
    </motion.figure>
  );
}

function ActCopy({ progress, index, act }: ActProps) {
  const start = ACT_SPAN * index;
  const end = start + ACT_SPAN;
  const first = index === 0;
  const last = index === ACT_COUNT - 1;
  const range = clamp01(
    ...(first
      ? [0, end - 0.09, end - 0.02]
      : last
        ? [start, start + 0.07]
        : [start, start + 0.07, end - 0.09, end - 0.02]),
  );
  const opacity = useClampedTransform(
    progress,
    range,
    first ? [1, 1, 0] : last ? [0, 1] : [0, 1, 1, 0],
  );
  const y = useClampedTransform(
    progress,
    range,
    first ? [0, 0, -40] : last ? [50, 0] : [50, 0, 0, -40],
  );
  return (
    <motion.div style={{ opacity, y }} className="col-start-1 row-start-1">
      <h3 className="font-poster text-[clamp(3.5rem,7.2vw,7rem)] text-gold">
        {act.k}
      </h3>
      <p className="mt-5 max-w-md text-lg leading-relaxed text-paper/80 xl:text-xl">
        {act.d}
      </p>
    </motion.div>
  );
}

function ActRail({ progress, index, act }: ActProps) {
  const start = ACT_SPAN * index;
  const scaleX = useClampedTransform(
    progress,
    clamp01(start, start + ACT_SPAN),
    [0, 1],
  );
  const opacity = useClampedTransform(
    progress,
    clamp01(start - 0.02, start + 0.03),
    [index === 0 ? 1 : 0.4, 1],
  );
  return (
    <motion.div style={{ opacity }} className="flex-1">
      <div className="relative h-px bg-paper/15">
        <motion.span
          style={{ scaleX }}
          className="absolute inset-0 origin-left bg-gold"
        />
      </div>
      <p className="label mt-3 flex justify-between text-paper/70">
        <span>{act.k}</span>
        <span className="text-gold">{String(index + 1).padStart(2, "0")}</span>
      </p>
    </motion.div>
  );
}

const COUNTER_INPUT = clamp01(
  ...ACTS.flatMap((_, i) =>
    i === 0 ? [0] : [ACT_SPAN * i, ACT_SPAN * i + 0.06],
  ),
);
const COUNTER_OUTPUT = ACTS.flatMap((_, i) =>
  i === 0
    ? ["0%"]
    : [`${-(100 / ACT_COUNT) * (i - 1)}%`, `${-(100 / ACT_COUNT) * i}%`],
);

function PinnedActs() {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });
  const counterY = useClampedTransform(
    scrollYProgress,
    COUNTER_INPUT,
    COUNTER_OUTPUT,
  );
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const rotateY = useSpring(useTransform(pointerX, [-0.5, 0.5], [-9, 9]), {
    stiffness: 120,
    damping: 18,
  });
  const rotateX = useSpring(useTransform(pointerY, [-0.5, 0.5], [7, -7]), {
    stiffness: 120,
    damping: 18,
  });

  return (
    <div
      ref={trackRef}
      className="relative"
      style={{ height: `${110 * ACT_COUNT + 40}vh` }}
    >
      <div
        ref={stageRef}
        onPointerMove={(event) => {
          if (event.pointerType !== "mouse") return;
          const stage = stageRef.current;
          if (!stage) return;
          const rect = stage.getBoundingClientRect();
          pointerX.set((event.clientX - rect.left) / rect.width - 0.5);
          pointerY.set((event.clientY - rect.top) / rect.height - 0.5);
          stage.style.setProperty("--mx", `${event.clientX - rect.left}px`);
          stage.style.setProperty("--my", `${event.clientY - rect.top}px`);
        }}
        onPointerLeave={() => {
          pointerX.set(0);
          pointerY.set(0);
        }}
        className="sticky top-0 flex h-screen flex-col overflow-hidden"
        style={{ "--mx": "70%", "--my": "40%" } as CSSProperties}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(520px circle at var(--mx) var(--my), rgb(242 205 109 / 0.13), transparent 65%)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          {ACTS.map((act, i) => (
            <ActWord
              key={act.k}
              progress={scrollYProgress}
              index={i}
              act={act}
            />
          ))}
        </div>
        <div className="gutter relative mx-auto grid w-full max-w-[100rem] flex-1 grid-cols-12 items-center gap-x-10">
          <div className="col-span-5">
            <p className="eyebrow mb-8 flex items-center gap-3 text-gold">
              <span aria-hidden className="h-px w-8 bg-gold" />
              {STATEMENT.actsEyebrow}
            </p>
            <div className="mb-6 flex items-baseline gap-3 text-paper/60">
              <span className="font-poster relative block h-[1em] overflow-hidden text-[clamp(2.5rem,4vw,4rem)] leading-none text-paper">
                <motion.span style={{ y: counterY }} className="block">
                  {ACTS.map((_, i) => (
                    // biome-ignore lint/suspicious/noArrayIndexKey: static counter digits
                    <span key={i} className="block h-[1em]">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  ))}
                </motion.span>
              </span>
              <span className="label">
                {"/ "}
                {String(ACT_COUNT).padStart(2, "0")}
              </span>
            </div>
            <div className="grid">
              {ACTS.map((act, i) => (
                <ActCopy
                  key={act.k}
                  progress={scrollYProgress}
                  index={i}
                  act={act}
                />
              ))}
            </div>
          </div>
          <div
            className="col-span-7 flex justify-center"
            style={{ perspective: "1400px" }}
          >
            <motion.div
              style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
              className="relative aspect-[4/5] h-[min(68vh,40rem)]"
            >
              {ACTS.map((act, i) => (
                <ActCard
                  key={act.k}
                  progress={scrollYProgress}
                  index={i}
                  act={act}
                />
              ))}
              <Ring
                progress={scrollYProgress}
                still={false}
                className="absolute -right-12 -top-12 z-10 size-32 xl:-right-16 xl:-top-16 xl:size-40"
              />
            </motion.div>
          </div>
        </div>
        <div className="gutter relative mx-auto flex w-full max-w-[100rem] gap-6 pb-8">
          {ACTS.map((act, i) => (
            <ActRail
              key={act.k}
              progress={scrollYProgress}
              index={i}
              act={act}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- swipeable acts (narrow screens / reduced motion) ---------- */

function SwipeActs({ still }: { still: boolean }) {
  const listRef = useRef<HTMLUListElement>(null);
  return (
    <div className="pb-20 sm:pb-28">
      <p className="eyebrow gutter mb-6 flex items-center gap-3 text-gold">
        <span aria-hidden className="h-px w-8 bg-gold" />
        {STATEMENT.actsEyebrow}
      </p>
      <ul
        ref={listRef}
        className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto px-[clamp(1rem,3vw,1.75rem)] pb-2"
      >
        {ACTS.map((act, i) => (
          <motion.li
            key={act.k}
            className="w-[82vw] max-w-sm shrink-0 snap-center"
            initial={!still && { opacity: 0, y: 40, rotate: i % 2 ? 3 : -3 }}
            whileInView={{ opacity: 1, y: 0, rotate: 0 }}
            viewport={{ once: true, margin: "-10% 0px" }}
            transition={{
              duration: 0.9,
              delay: 0.08 * i,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            <MaybeCoverflow container={still ? undefined : listRef}>
              <figure className="relative aspect-[4/5] overflow-hidden rounded-[1.6rem] border border-paper/15">
                <Img
                  src={act.image}
                  alt={act.alt}
                  sizes="82vw"
                  className="object-cover"
                />
                <span className="absolute inset-0 bg-linear-to-t from-ink/85 via-ink/10 to-transparent" />
                <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5">
                  <span className="font-poster text-[2.6rem] text-paper">
                    {act.k}
                  </span>
                  <span className="label rounded-full bg-gold px-3 py-1.5 text-ink">
                    {String(i + 1).padStart(2, "0")}
                    {" / "}
                    {String(ACT_COUNT).padStart(2, "0")}
                  </span>
                </figcaption>
              </figure>
              <p className="mt-4 leading-relaxed text-paper/80">{act.d}</p>
            </MaybeCoverflow>
          </motion.li>
        ))}
      </ul>
      {still ? null : (
        <div className="gutter">
          <SwipeBar container={listRef} hint={STATEMENT.swipeHint} />
        </div>
      )}
    </div>
  );
}

export function Statement() {
  const reduced = useReducedMotion() ?? false;
  const wide = useIsWide();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.85", "end 0.6"],
  });
  const floats = STATEMENT.floats;

  return (
    <section
      id="story"
      className="relative rounded-b-[1.6rem] bg-ink text-paper sm:rounded-b-[2.5rem]"
    >
      <Embers />
      <div
        ref={ref}
        className="gutter relative mx-auto max-w-[100rem] py-24 text-center sm:py-32 lg:py-44"
      >
        <FloatPhoto
          progress={scrollYProgress}
          {...floats[0]}
          from={wide ? 90 : 40}
          to={wide ? -110 : -50}
          rotate={[-9, -3]}
          className="left-[2%] top-[3%] aspect-[3/4] w-[4.5rem] rounded-[1rem] lg:left-[3%] lg:top-[16%] lg:w-40 lg:rounded-[1.4rem] xl:w-48"
        />
        <FloatPhoto
          progress={scrollYProgress}
          {...floats[1]}
          from={wide ? 140 : 60}
          to={wide ? -60 : -30}
          rotate={[8, 2]}
          className="right-[3%] top-[6%] aspect-square w-16 rounded-full lg:right-[4%] lg:top-[10%] lg:w-36 xl:w-44"
        />
        <FloatPhoto
          progress={scrollYProgress}
          {...floats[2]}
          from={wide ? 60 : 30}
          to={wide ? -150 : -60}
          rotate={[5, 12]}
          className="bottom-[2%] right-[6%] aspect-[4/5] w-[4.5rem] rounded-[1rem] lg:bottom-[12%] lg:right-[10%] lg:w-32 lg:rounded-[1.4rem] xl:w-40"
        />
        <p className="eyebrow mb-7 inline-flex items-center gap-3 text-gold">
          <span aria-hidden className="h-px w-8 bg-gold" />
          {STATEMENT.eyebrow}
          <span aria-hidden className="h-px w-8 bg-gold" />
        </p>
        <h2 className="font-poster relative mx-auto max-w-[13ch] text-[clamp(3rem,9.4vw,9rem)] text-balance">
          {reduced ? (
            <StatementWords progress={null} tone="ink" />
          ) : (
            <>
              <span className="text-paper/10" aria-hidden>
                <StatementWords progress={null} tone="base" />
              </span>
              <span className="absolute inset-0">
                <StatementWords progress={scrollYProgress} tone="ink" />
              </span>
            </>
          )}
        </h2>
        <div className="mx-auto mt-10 flex max-w-2xl flex-col items-center gap-6 sm:mt-12">
          <p className="text-lg leading-relaxed text-paper/70 sm:text-xl">
            {STATEMENT.sub}
          </p>
          <Ring
            progress={scrollYProgress}
            still={reduced}
            className="size-24 lg:hidden"
          />
        </div>
      </div>
      {wide && !reduced ? <PinnedActs /> : <SwipeActs still={reduced} />}
    </section>
  );
}
