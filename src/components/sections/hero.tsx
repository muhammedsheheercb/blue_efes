"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { MaskLines } from "@/components/motion/mask-lines";
import { OpenBadge } from "@/components/site/open-badge";
import { SiteLink } from "@/components/site/site-link";
import { HERO } from "@/content/copy";
import type { SiteData } from "@/data/site";

/** `SEO.kind` in the reference copy dictionary (not part of `@/content/copy`). */
const SEO_KIND = "Turkish restaurant";

/** Height of the bottom fade into the next section. */
const FADE_HEIGHT = "12svh";

type NetworkInformationLike = { saveData?: boolean; effectiveType?: string };

interface HeroVideoProps {
  src: string;
  srcSm?: string;
  poster: string;
  alt: string;
  className?: string;
}

function HeroVideo({
  src,
  srcSm,
  poster,
  alt,
  className = "",
}: HeroVideoProps) {
  const reduced = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (reduced) return;
    const connection = (
      navigator as Navigator & { connection?: NetworkInformationLike }
    ).connection;
    if (
      connection?.saveData ||
      (connection?.effectiveType && /2g/.test(connection.effectiveType))
    )
      return;
    const timer = window.setTimeout(() => setEnabled(true), 0);
    return () => window.clearTimeout(timer);
  }, [reduced]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !enabled) return;
    video.muted = true;
    video.defaultMuted = true;
    let visible = true;
    const tryPlay = () => {
      if (visible && !document.hidden)
        video
          .play()
          .then(() => setPlaying(true))
          .catch(() => setPlaying(false));
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) tryPlay();
      else video.pause();
    });
    observer.observe(video);
    const onVisibility = () => (document.hidden ? video.pause() : tryPlay());
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [enabled]);

  return (
    <div aria-hidden className={`overflow-hidden ${className}`}>
      {/* biome-ignore lint/performance/noImgElement: reference renders a plain poster img under the video */}
      <img
        src={poster}
        alt={alt}
        className="absolute inset-0 h-full w-full object-cover"
      />
      {enabled ? (
        <video
          ref={videoRef}
          muted
          loop
          playsInline
          preload="auto"
          poster={poster}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${playing ? "opacity-100" : "opacity-0"}`}
        >
          {srcSm ? (
            <source src={srcSm} type="video/mp4" media="(max-width: 767px)" />
          ) : null}
          <source src={src} type="video/mp4" />
        </video>
      ) : null}
    </div>
  );
}

export function Hero({ data }: { data: SiteData }) {
  const order = data.links.order;
  const [firstSentence, ...restSentences] = HERO.body.split(/(?<=\.)\s+/);
  const linePairs = HERO.lines.reduce<string[][]>((pairs, line, i) => {
    if (i % 2 === 0) pairs.push([line]);
    else pairs[pairs.length - 1].push(line);
    return pairs;
  }, []);

  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.18]);
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "-22%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.65, 1], [1, 0.15, 0]);

  const lead: ReactNode = data.restaurant?.name ? (
    <span className="label mb-4 block text-gold md:mb-5">
      {data.restaurant.name} · {SEO_KIND}
      {data.area ? ` in ${data.area}` : ""}
      <span className="sr-only">: </span>
    </span>
  ) : null;

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative flex min-h-svh flex-col overflow-hidden bg-ink text-white"
    >
      <motion.div
        className="absolute inset-0 will-change-transform"
        style={reduced ? undefined : { scale }}
      >
        <HeroVideo
          src={HERO.video}
          srcSm={HERO.videoSm}
          poster={HERO.poster}
          alt={HERO.imageAlt}
          className="absolute inset-0"
        />
      </motion.div>
      <div aria-hidden className="absolute inset-0 bg-ink/45 max-md:hidden" />
      <div
        aria-hidden
        className="absolute inset-0 bg-linear-to-t from-ink via-ink/55 to-ink/25 md:hidden"
      />
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-40 bg-linear-to-b from-ink/60 to-transparent md:hidden"
      />
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 bg-linear-to-b from-transparent to-ink max-md:hidden"
        style={{ height: FADE_HEIGHT }}
      />
      <motion.div
        className="gutter relative flex flex-1 flex-col items-center justify-center pt-32 pb-[calc(12svh+4.5rem)] text-center max-md:items-start max-md:justify-end max-md:pb-8 max-md:text-left md:pt-40"
        style={reduced ? undefined : { y, opacity }}
      >
        {data.restaurant ? (
          <OpenBadge
            restaurant={data.restaurant}
            className="mb-5 bg-white text-ink max-md:border max-md:border-white/25 max-md:bg-white/12 max-md:text-white max-md:backdrop-blur-md"
          />
        ) : null}
        <div>
          <MaskLines
            as="h1"
            lead={lead}
            lines={linePairs.map((pair, i) => (
              <span
                // biome-ignore lint/suspicious/noArrayIndexKey: static line list
                key={i}
                className={`md:flex md:justify-center md:gap-x-[0.22em] ${i === 1 ? "max-md:text-gold" : ""}`}
              >
                {pair.map((line) => (
                  <span
                    key={line}
                    className="block md:inline-block md:whitespace-nowrap"
                  >
                    {line}
                  </span>
                ))}
              </span>
            ))}
            className="font-poster mx-auto text-[clamp(3.6rem,19vw,6.25rem)] leading-[0.86] text-white max-md:mx-0 md:text-[clamp(5rem,10.5vw,9.25rem)] md:leading-[0.9]"
            stagger={0.14}
          />
        </div>
        <p className="mt-5 max-w-xl text-[1rem] leading-relaxed text-white/85 max-md:max-w-[19rem] sm:text-base md:mt-7 md:text-lg">
          {firstSentence}
          {restSentences.length ? (
            <span className="hidden md:inline"> {restSentences.join(" ")}</span>
          ) : null}
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3 max-md:hidden md:mt-8">
          {order ? (
            <>
              <SiteLink href={order} className="pill pill-white">
                Order online
              </SiteLink>
              <SiteLink href="#book" className="pill pill-line text-white">
                Book a table
              </SiteLink>
            </>
          ) : (
            <SiteLink href="#book" className="pill pill-white">
              Book a table
            </SiteLink>
          )}
          <SiteLink
            href="#story"
            aria-label="Scroll down"
            className="inline-flex size-12 items-center justify-center rounded-full border-[1.5px] border-white text-lg text-white transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:translate-y-0.5"
          >
            <span aria-hidden>↓</span>
          </SiteLink>
        </div>
        <motion.div
          initial={!reduced && { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="mt-8 flex w-full items-end justify-between gap-4 border-t border-white/20 pt-4 md:hidden"
        >
          <p className="text-[0.85rem] leading-snug text-white/70">
            {data.hours?.line}
          </p>
          <SiteLink
            href="#story"
            className="flex shrink-0 flex-col items-center gap-2 text-white/80"
            aria-label="Scroll down"
          >
            <span className="label">{HERO.scroll}</span>
            <span
              aria-hidden
              className="relative block h-9 w-px overflow-hidden bg-white/25"
            >
              <span className="scroll-cue absolute inset-x-0 top-0 h-1/3 bg-gold" />
            </span>
          </SiteLink>
        </motion.div>
      </motion.div>
      {data.hours?.line ? (
        <div
          className="gutter absolute inset-x-0 max-md:hidden"
          style={{ bottom: `calc(${FADE_HEIGHT} + 1.25rem)` }}
        >
          <p className="mx-auto max-w-7xl text-[0.8125rem] text-white/70">
            {data.hours.line}
          </p>
        </div>
      ) : null}
    </section>
  );
}
