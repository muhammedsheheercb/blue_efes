"use client";

import {
  type MotionValue,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { type CSSProperties, Suspense, useRef } from "react";
import { MaskLines } from "@/components/motion/mask-lines";
import { Reveal } from "@/components/motion/reveal";
import { OpenBadge } from "@/components/site/open-badge";
import { SiteLink } from "@/components/site/site-link";
import { Wordmark } from "@/components/site/wordmark";
import { BRAND, FOOTER } from "@/content/copy";
import type { SiteData } from "@/data/site";
import { useIsWide } from "@/hooks/use-is-wide";
import { BookRing } from "./footer/book-ring";
import { FooterClock } from "./footer/clock";
import { GiantName } from "./footer/giant-name";
import { FooterTicket } from "./footer/ticket";

function CurrentYear() {
  return new Date().getFullYear();
}

/** [left %, size px, duration s, delay s, drift px] for the rising embers. */
const EMBERS: readonly (readonly [number, number, number, number, number])[] = [
  [4, 3, 13, 0, 26],
  [12, 4, 10, 4, -18],
  [21, 3, 15, 8, 32],
  [30, 5, 11, 2, -26],
  [40, 3, 14, 6, 20],
  [50, 4, 10, 1, -22],
  [60, 3, 16, 9, 28],
  [70, 5, 12, 3, -16],
  [80, 3, 13, 7, 22],
  [89, 4, 11, 5, -28],
  [96, 3, 15, 10, 14],
];

/**
 * useTransform with the input range clamped to [0, 1] and padded at both ends
 * so the output holds its first/last value outside the given range.
 */
function useClampedTransform(
  value: MotionValue<number>,
  input: number[],
  output: number[],
) {
  const stops = input.map((v) => Math.min(1, Math.max(0, v)));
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

const LINK_CLASS =
  "relative inline-flex min-h-11 items-center text-[1.05rem] text-paper/85 transition-colors duration-300 hover:text-gold after:absolute after:inset-x-0 after:bottom-2 after:h-px after:origin-left after:scale-x-0 after:bg-gold after:transition-transform after:duration-500 after:ease-out-expo hover:after:scale-x-100";

export function Footer({ data }: { data: SiteData }) {
  const still = useReducedMotion() ?? false;
  const wide = useIsWide();
  const ref = useRef<HTMLElement>(null);
  const restaurant = data.restaurant;
  const name = restaurant?.name ?? "Blue Efes";
  const phone =
    restaurant?.phone ?? data.links.phoneHref?.replace(/^tel:/, "") ?? null;
  const email = data.links.emailHref?.replace(/^mailto:/, "") ?? null;
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end end"],
  });
  const fill = useClampedTransform(scrollYProgress, [0.45, 0.98], [0, 1]);
  const nameY = useClampedTransform(scrollYProgress, [0, 1], [60, 0]);
  const hasVisit =
    data.addressLines.length > 0 ||
    !!(data.links.phoneHref && phone) ||
    !!(data.links.emailHref && email) ||
    !!data.links.maps;

  return (
    <footer ref={ref} className="gutter pt-4 pb-4">
      <div className="slab relative overflow-hidden bg-navy-deep text-paper ring-1 ring-white/[0.08]">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="absolute inset-x-0 bottom-0 h-[55%] bg-linear-to-t from-[#3a1606]/75 via-[#2a1208]/25 to-transparent" />
          <span
            className="heat-blob bg-ember"
            style={
              {
                left: "-8%",
                bottom: "-16%",
                width: "48%",
                height: "34%",
                "--dur": "5.5s",
              } as CSSProperties
            }
          />
          <span
            className="heat-blob bg-gold"
            style={
              {
                left: "30%",
                bottom: "-20%",
                width: "42%",
                height: "32%",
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
                bottom: "-18%",
                width: "46%",
                height: "36%",
                "--dur": "6.2s",
                "--delay": "0.6s",
              } as CSSProperties
            }
          />
          {EMBERS.map(([left, size, dur, delay, dx], i) => (
            <span
              // biome-ignore lint/suspicious/noArrayIndexKey: static ember list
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

        <div className="relative mx-auto max-w-[100rem] px-[clamp(1.25rem,4vw,3.5rem)] pt-14 sm:pt-20">
          <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <Reveal>
                <Wordmark size="lg" className="mb-7" />
              </Reveal>
              <MaskLines
                className="font-poster text-[clamp(3.6rem,11vw,10.5rem)]"
                lines={FOOTER.closing.map((line, i) =>
                  i === FOOTER.closing.length - 1 ? (
                    // biome-ignore lint/suspicious/noArrayIndexKey: static closing lines
                    <span key={i} className="text-ember">
                      {line}
                    </span>
                  ) : (
                    line
                  ),
                )}
              />
              <Reveal delay={0.1}>
                <p className="mt-5 text-lg text-paper/70">{BRAND.cuisine}</p>
              </Reveal>
            </div>
            <Reveal
              delay={0.15}
              className="flex items-center gap-6 max-sm:hidden lg:flex-col lg:items-end"
            >
              <BookRing still={still} />
              {data.links.order ? (
                <SiteLink
                  href={data.links.order}
                  className="pill border border-paper/30 text-paper hover:border-gold hover:text-gold"
                >
                  {FOOTER.order} <span aria-hidden>↗</span>
                </SiteLink>
              ) : null}
            </Reveal>
          </div>

          <div id={wide ? undefined : "ways"}>
            <motion.div
              initial={
                !still && {
                  opacity: 0,
                  rotateX: 38,
                  y: 60,
                  transformPerspective: 1100,
                }
              }
              whileInView={{ opacity: 1, rotateX: 0, y: 0 }}
              viewport={{ once: true, margin: "-12% 0px" }}
              transition={{ type: "spring", stiffness: 90, damping: 16 }}
              style={{ transformOrigin: "50% 100%" }}
            >
              <FooterTicket data={data} name={name} />
            </motion.div>
          </div>

          <div
            className={`mt-10 grid gap-x-10 gap-y-12 border-t border-paper/15 pt-8 sm:mt-20 sm:grid-cols-2 sm:pt-12 ${hasVisit ? "lg:grid-cols-[1.1fr_1fr_1.2fr_0.8fr]" : "lg:grid-cols-[1.1fr_1.4fr_0.8fr]"}`}
          >
            <Reveal className="max-sm:hidden">
              {restaurant ? (
                <FooterClock
                  timezone={restaurant.timezone}
                  locale={restaurant.locale}
                  name={name}
                />
              ) : null}
              {restaurant ? (
                <div className="mt-5">
                  <OpenBadge restaurant={restaurant} />
                </div>
              ) : null}
              {data.hours ? (
                <p className="mt-4 text-sm text-paper/60">{data.hours.line}</p>
              ) : null}
            </Reveal>

            {hasVisit ? (
              <Reveal delay={0.06} className="max-sm:hidden">
                <p className="label text-paper/55">{FOOTER.visit}</p>
                {data.addressLines.length ? (
                  <address className="mt-4 text-[1.05rem] leading-relaxed not-italic text-paper/90">
                    {data.addressLines.map((line) => (
                      <span key={line} className="block">
                        {line}
                      </span>
                    ))}
                  </address>
                ) : null}
                <div className="mt-3 flex flex-col items-start">
                  {data.links.phoneHref && phone ? (
                    <a href={data.links.phoneHref} className={LINK_CLASS}>
                      {phone}
                    </a>
                  ) : null}
                  {data.links.emailHref && email ? (
                    <a href={data.links.emailHref} className={LINK_CLASS}>
                      {email}
                    </a>
                  ) : null}
                  {data.links.maps ? (
                    <a
                      href={data.links.maps}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${LINK_CLASS} text-gold!`}
                    >
                      {FOOTER.directions} ↗
                    </a>
                  ) : null}
                </div>
              </Reveal>
            ) : null}

            {data.hours ? (
              <Reveal delay={0.12} className="max-sm:hidden">
                <p className="label text-paper/55">{FOOTER.hours}</p>
                <table className="mt-4 w-full text-[0.95rem]">
                  <tbody>
                    {data.hours.rows.map((row) => (
                      <tr
                        key={row.weekday}
                        aria-current={row.today ? "date" : undefined}
                        className={
                          row.today
                            ? "text-ink"
                            : row.closed
                              ? "text-paper/40"
                              : "text-paper/85"
                        }
                      >
                        <th
                          scope="row"
                          className={`py-1.5 pr-4 pl-3 text-left font-medium ${row.today ? "rounded-l-full bg-gold" : ""}`}
                        >
                          <span className="inline-flex items-center gap-2">
                            {row.today ? (
                              <span className="relative flex size-1.5">
                                <span className="absolute inset-0 animate-ping rounded-full bg-ink/60" />
                                <span className="relative size-1.5 rounded-full bg-ink" />
                              </span>
                            ) : null}
                            {row.label}
                          </span>
                        </th>
                        <td
                          className={`py-1.5 pr-3 text-right tabular-nums ${row.today ? "rounded-r-full bg-gold font-semibold" : ""}`}
                        >
                          {row.value}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Reveal>
            ) : null}

            <Reveal delay={0.18}>
              <p className="label text-paper/55">{FOOTER.explore}</p>
              <ul className="mt-2 grid grid-cols-2 gap-x-6 sm:flex sm:flex-col sm:items-start">
                {FOOTER.links.map((link, i) => (
                  <li key={link.href}>
                    <SiteLink
                      href={link.href}
                      className={`${LINK_CLASS} max-sm:w-full max-sm:gap-3 max-sm:border-b max-sm:border-paper/10`}
                    >
                      <span
                        aria-hidden
                        className="label text-gold/70 sm:hidden"
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      {link.label}
                    </SiteLink>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          {data.groups.length ? (
            <Reveal className="mt-10 sm:mt-12">
              <p className="label mb-3 text-paper/55 sm:hidden">
                {FOOTER.onMenu}
              </p>
              <div className="no-scrollbar flex items-center gap-2 max-sm:-mx-[clamp(1.25rem,4vw,3.5rem)] max-sm:snap-x max-sm:overflow-x-auto max-sm:px-[clamp(1.25rem,4vw,3.5rem)] sm:flex-wrap">
                <span className="label mr-2 text-paper/55 max-sm:hidden">
                  {FOOTER.onMenu}
                </span>
                {data.groups.map((group) => (
                  <SiteLink
                    key={group.id}
                    href={`/menu#${group.id}`}
                    className="pill min-h-11! shrink-0 snap-start border border-paper/20 px-4! text-[0.85rem]! whitespace-nowrap text-paper/80 hover:-translate-y-0.5 hover:border-gold hover:bg-gold hover:text-ink sm:min-h-10!"
                  >
                    {group.title}
                    <span className="text-[0.7rem] tabular-nums opacity-60">
                      {String(group.count).padStart(2, "0")}
                    </span>
                  </SiteLink>
                ))}
              </div>
            </Reveal>
          ) : null}

          <div className="mt-10 flex flex-col gap-4 border-t border-paper/15 pt-6 text-sm text-paper/55 max-sm:items-center max-sm:text-center sm:mt-12 md:flex-row md:items-center md:justify-between">
            <p>
              ©{" "}
              <Suspense fallback={null}>
                <CurrentYear />
              </Suspense>{" "}
              {name} · {FOOTER.allergy}
            </p>
            <div className="flex items-center gap-5 max-sm:flex-col max-sm:gap-2">
              <a
                href="https://www.swiftt.ai"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center underline-offset-4 hover:text-paper hover:underline"
              >
                {FOOTER.credit}
              </a>
              <button
                type="button"
                onClick={() =>
                  window.scrollTo({
                    top: 0,
                    behavior: still ? "auto" : "smooth",
                  })
                }
                className="group inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-paper/25 px-4 text-paper/85 transition-colors duration-300 hover:border-gold hover:text-gold"
              >
                {FOOTER.top}
                <span
                  aria-hidden
                  className="transition-transform duration-500 ease-out-expo group-hover:-translate-y-1"
                >
                  ↑
                </span>
              </button>
            </div>
          </div>
        </div>

        <GiantName name={name} fill={fill} y={nameY} still={still} />
      </div>
    </footer>
  );
}
