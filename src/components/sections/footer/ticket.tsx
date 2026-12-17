"use client";

import type { ReactNode } from "react";
import { OpenBadge } from "@/components/site/open-badge";
import { SiteLink } from "@/components/site/site-link";
import { FOOTER } from "@/content/copy";
import type { SiteData } from "@/data/site";
import { FooterClock } from "./clock";

interface TicketRowProps {
  href?: string;
  external?: boolean;
  label: string;
  icon: ReactNode;
  children: ReactNode;
}

function TicketRow({
  href,
  external = false,
  label,
  icon,
  children,
}: TicketRowProps) {
  const inner = (
    <>
      <span
        aria-hidden
        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-paper/[0.07] text-gold"
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="label block text-paper/50">{label}</span>
        <span className="mt-1 block text-[1rem] leading-snug text-paper [overflow-wrap:anywhere]">
          {children}
        </span>
      </span>
      {href ? (
        <span aria-hidden className="text-paper/40">
          {external ? "↗" : "→"}
        </span>
      ) : null}
    </>
  );
  const base = "flex min-h-16 items-center gap-3.5 py-3";
  return href ? (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={`${base} tap-feedback`}
    >
      {inner}
    </a>
  ) : (
    <div className={base}>{inner}</div>
  );
}

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-[1.15rem]">
      <path
        d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle
        cx="12"
        cy="10"
        r="2.3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-[1.1rem]">
      <path
        d="M6.6 3.5h2.6l1.4 4-2 1.3a11 11 0 0 0 6.6 6.6l1.3-2 4 1.4v2.6a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-[1.15rem]">
      <rect
        x="3.5"
        y="5.5"
        width="17"
        height="13"
        rx="2.2"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="m4.5 7 7.5 6 7.5-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Mobile-only "ticket" card: clock, open badge, contact rows, hours, CTAs. */
export function FooterTicket({ data, name }: { data: SiteData; name: string }) {
  const restaurant = data.restaurant;
  const today = data.hours?.rows.find((row) => row.today) ?? null;
  const phoneHref = data.links.phoneHref;
  const phone = restaurant?.phone ?? phoneHref?.replace(/^tel:/, "") ?? null;
  const emailHref = data.links.emailHref;
  const email = emailHref?.replace(/^mailto:/, "") ?? null;
  const hasContact =
    data.addressLines.length > 0 ||
    !!(phoneHref && phone) ||
    !!(emailHref && email);

  return (
    <div className="relative mt-10 rounded-[1.6rem] border border-dashed border-paper/25 bg-paper/[0.04] backdrop-blur-[2px] sm:hidden">
      <div className="p-5">
        {restaurant ? (
          <FooterClock
            timezone={restaurant.timezone}
            locale={restaurant.locale}
            name={name}
          />
        ) : null}
        {restaurant ? (
          <div className="mt-3">
            <OpenBadge restaurant={restaurant} />
          </div>
        ) : null}
        {hasContact ? (
          <ul className="mt-5 divide-y divide-paper/15 border-t border-paper/15">
            {data.addressLines.length ? (
              <li>
                <TicketRow
                  href={data.links.maps}
                  external
                  label={FOOTER.visit}
                  icon={<PinIcon />}
                >
                  <address className="not-italic">
                    {data.addressLines.join(", ")}
                  </address>
                </TicketRow>
              </li>
            ) : null}
            {phoneHref && phone ? (
              <li>
                <TicketRow
                  href={phoneHref}
                  label={FOOTER.call}
                  icon={<PhoneIcon />}
                >
                  {phone}
                </TicketRow>
              </li>
            ) : null}
            {emailHref && email ? (
              <li>
                <TicketRow
                  href={emailHref}
                  label={FOOTER.email}
                  icon={<MailIcon />}
                >
                  {email}
                </TicketRow>
              </li>
            ) : null}
          </ul>
        ) : null}
        {data.hours ? (
          <details
            className={`group border-t border-paper/15 ${hasContact ? "" : "mt-4"}`}
          >
            <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 pt-3 [&::-webkit-details-marker]:hidden">
              <span className="label text-paper/55">{FOOTER.hours}</span>
              <span className="ml-auto text-[0.95rem] tabular-nums text-paper">
                {today
                  ? today.closed
                    ? FOOTER.closedToday
                    : `${FOOTER.today} · ${today.value}`
                  : FOOTER.week}
              </span>
              <span
                aria-hidden
                className="flex size-8 items-center justify-center rounded-full border border-paper/25 text-paper/70 transition-transform duration-300 group-open:rotate-180"
              >
                <svg viewBox="0 0 24 24" className="size-4">
                  <path
                    d="m6 9 6 6 6-6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </summary>
            <ul className="mt-2 pb-1">
              {data.hours.rows.map((row) => (
                <li
                  key={row.weekday}
                  aria-current={row.today ? "date" : undefined}
                  className={`flex justify-between rounded-full px-3 py-1.5 text-[0.95rem] ${row.today ? "bg-gold font-semibold text-ink" : row.closed ? "text-paper/40" : "text-paper/80"}`}
                >
                  <span>{row.label}</span>
                  <span className="tabular-nums">{row.value}</span>
                </li>
              ))}
            </ul>
          </details>
        ) : null}
      </div>
      <div
        aria-hidden
        className="relative h-0 border-t border-dashed border-paper/25"
      >
        <span className="absolute -left-[9px] -top-[9px] size-[18px] rounded-full border border-dashed border-paper/25 bg-navy-deep [clip-path:inset(0_0_0_50%)]" />
        <span className="absolute -right-[9px] -top-[9px] size-[18px] rounded-full border border-dashed border-paper/25 bg-navy-deep [clip-path:inset(0_50%_0_0)]" />
      </div>
      <div className="grid grid-cols-2 gap-2.5 p-4">
        <SiteLink
          href="#book"
          className="pill pill-gold min-h-13 justify-center"
        >
          {FOOTER.cta} <span aria-hidden>↑</span>
        </SiteLink>
        {data.links.maps ? (
          <a
            href={data.links.maps}
            target="_blank"
            rel="noopener noreferrer"
            className="pill min-h-13 justify-center border border-paper/30 text-paper"
          >
            {FOOTER.directions} <span aria-hidden>↗</span>
          </a>
        ) : phoneHref ? (
          <a
            href={phoneHref}
            className="pill min-h-13 justify-center border border-paper/30 text-paper"
          >
            {FOOTER.call}
          </a>
        ) : null}
        {data.links.order ? (
          <SiteLink
            href={data.links.order}
            className="pill col-span-2 min-h-12 justify-center border border-paper/20 text-paper/85"
          >
            {FOOTER.order} <span aria-hidden>↗</span>
          </SiteLink>
        ) : null}
      </div>
    </div>
  );
}
