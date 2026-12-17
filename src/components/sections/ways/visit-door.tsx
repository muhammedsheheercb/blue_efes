"use client";

import { motion } from "framer-motion";
import { Img } from "@/components/motion/img";
import { OpenBadge } from "@/components/site/open-badge";
import { SiteLink } from "@/components/site/site-link";
import { WAYS } from "@/content/copy";
import type { SiteData } from "@/data/site";
import { DoorFrame, Rise, Row } from "./shared";

interface DoorProps {
  data: SiteData;
  open: boolean;
  still: boolean;
}

/** Door 03: shopfront, address, phone, opening hours and a lazy map. */
export function VisitDoor({ data, open, still }: DoorProps) {
  const copy = WAYS.doors.visit;
  // `failure` is set by the reference data loader when the restaurant system is unreachable.
  const { links, hours, restaurant, addressLines, failure } =
    data as SiteData & { failure?: boolean };
  const phone =
    restaurant?.phone ?? links.phoneHref?.replace(/^tel:/, "") ?? null;

  return (
    <>
      <span className="absolute inset-0 bg-ink" />
      <div className="absolute inset-x-0 top-0 h-[46%] overflow-hidden">
        <motion.div
          className="absolute inset-y-0 -inset-x-[6%]"
          animate={
            still || !open
              ? { x: "0%", scale: 1.02 }
              : { x: ["-3%", "3%", "-3%"], scale: 1.08 }
          }
          transition={
            still || !open
              ? { duration: 1 }
              : {
                  x: { duration: 26, repeat: Infinity, ease: "easeInOut" },
                  scale: { duration: 6, ease: "easeOut" },
                }
          }
        >
          <Img
            src={copy.image}
            alt={copy.imageAlt}
            sizes="(min-width:1024px) 70vw, 95vw"
            className="object-cover object-[50%_46%]"
          />
        </motion.div>
        <span className="absolute inset-x-0 bottom-0 h-[38%] bg-linear-to-t from-ink to-transparent" />
        {open && restaurant ? (
          <Rise delay={0.3} still={still}>
            <span className="absolute right-5 top-5 block">
              <OpenBadge restaurant={restaurant} />
            </span>
          </Rise>
        ) : null}
      </div>
      <DoorFrame
        open={open}
        tone="dark"
        numeral="03"
        title={copy.k}
        still={still}
        full
      >
        <Rise delay={0.16} still={still}>
          <p className="-mt-1 max-w-sm text-lg leading-relaxed text-paper/80">
            {copy.d}
          </p>
        </Rise>
        {failure ? (
          <Rise delay={0.26} still={still}>
            <p className="mt-5 max-w-sm border-t border-paper/20 pt-3 text-[0.95rem] text-paper/70">
              Hours and address appear here once the restaurant's system is
              connected.
            </p>
          </Rise>
        ) : (
          <div className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-[1fr_1.15fr_1.1fr]">
            <Rise delay={0.24} still={still}>
              {addressLines.length ? (
                <Row tone="dark">
                  <address className="not-italic">
                    {addressLines.map((line) => (
                      <span key={line} className="block">
                        {line}
                      </span>
                    ))}
                  </address>
                </Row>
              ) : null}
              {links.phoneHref && phone ? (
                <Row tone="dark">
                  <SiteLink
                    href={links.phoneHref}
                    className="inline-flex min-h-11 items-center underline-offset-4 hover:underline"
                  >
                    {phone}
                  </SiteLink>
                </Row>
              ) : null}
              {links.maps ? (
                <SiteLink
                  href={links.maps}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pill pill-gold mt-4"
                >
                  {copy.cta} <span aria-hidden>↗</span>
                </SiteLink>
              ) : null}
            </Rise>
            {hours ? (
              <Rise delay={0.32} still={still}>
                <p className="label mb-2 text-paper/55">{copy.hoursLabel}</p>
                <table className="w-full text-[0.85rem]">
                  <tbody>
                    {hours.rows.map((row) => (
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
                          className={`py-[0.3rem] pr-4 text-left font-medium ${row.today ? "rounded-l-full bg-gold pl-3" : "pl-3"}`}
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
                          className={`py-[0.3rem] text-right tabular-nums ${row.today ? "rounded-r-full bg-gold pr-3 font-semibold" : "pr-3"}`}
                        >
                          {row.value}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Rise>
            ) : null}
            {links.mapEmbed ? (
              <Rise delay={0.4} still={still}>
                <div className="hidden lg:block">
                  <p className="label mb-2 text-paper/55">{copy.mapLabel}</p>
                  <div className="relative h-[11.5rem] overflow-hidden rounded-[1.4rem] border border-paper/15 bg-navy">
                    <iframe
                      src={links.mapEmbed}
                      title={`Map: ${restaurant?.name ?? "the restaurant"}`}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      className="absolute inset-0 size-full border-0 [filter:saturate(0.85)_contrast(1.05)]"
                    />
                  </div>
                </div>
              </Rise>
            ) : null}
          </div>
        )}
      </DoorFrame>
    </>
  );
}
