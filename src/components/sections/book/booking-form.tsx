"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
} from "framer-motion";
import { useTransitionRouter } from "next-view-transitions";
import {
  type FormEvent,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useTransition,
} from "react";
import { type FieldErrors, useForm, useWatch } from "react-hook-form";
import { Temple } from "@/components/site/temple";
import { BOOK } from "@/content/copy";
import type { Restaurant } from "@/data/site";
import { useNow } from "@/hooks/use-now";
import { ROUTES } from "@/lib/routes";
import {
  Field,
  FieldError,
  SectionLabel,
  SummaryField,
} from "./booking-fields";
import {
  type BookingValues,
  bookingSchema,
  WHEN_FIELDS,
} from "./booking-schema";
import { COUNTRIES, flag } from "./countries";
import type { BookingPick } from "./pick";
import {
  addDays,
  addMonths,
  EASE,
  FIELD,
  FIELD_FULL,
  hoursFor,
  localNow,
  PEER_RING,
  radioId,
  SLOT_GROUPS,
  type SlotGroupKey,
  STEPS,
  type Step,
  slotsFor,
} from "./slots";

const FORM = BOOK.form;

export interface BookingFormProps {
  restaurant: Restaurant;
  /** Only used by the reference's server-error alert, which is not reachable here. */
  phoneHref: string;
  onPick?: (pick: BookingPick) => void;
  /** Only used by the reference's "Request sent" state, which is not reachable here. */
  onAgain?: () => void;
}

interface CalendarDay {
  iso: string;
  isToday: boolean;
  inRange: boolean;
  weekday: string;
  day: string;
  month: string;
  long: string;
  hours: string | null;
  open: boolean;
  stripOnly?: boolean;
}

type FieldName = keyof BookingValues;

/** Mirrors the reference: an error on a "when" field sends you back there. */
function stepForErrors(errors: FieldErrors<BookingValues>): Step | null {
  if (WHEN_FIELDS.some((f) => errors[f])) return "when";
  return Object.keys(errors).length ? "who" : null;
}

const STEPPER =
  "flex size-12 shrink-0 items-center justify-center rounded-full border border-paper/20 text-2xl leading-none text-paper transition-colors hover:border-gold hover:text-gold disabled:opacity-30 disabled:hover:border-paper/20 disabled:hover:text-paper";
const MONTH_BUTTON =
  "flex size-11 shrink-0 items-center justify-center rounded-full border border-paper/20 text-paper transition-colors hover:border-gold hover:text-gold disabled:opacity-25 disabled:hover:border-paper/20 disabled:hover:text-paper";

/**
 * The "Pick your night." booking ticket. Table booking is out of scope for
 * this project: a valid submission navigates to the local reservation route
 * (which renders the 404 page) instead of booking anything.
 */
export function BookingForm({ restaurant, onPick }: BookingFormProps) {
  const router = useTransitionRouter();
  const [pending, startTransition] = useTransition();
  const reduced = useReducedMotion() ?? false;
  const layoutId = useId();
  const nowDate = useNow();
  const now = useMemo(
    () => (nowDate ? localNow(nowDate, restaurant.timezone) : null),
    [nowDate, restaurant.timezone],
  );

  const [pickedDate, setPickedDate] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [guests, setGuests] = useState(2);
  const [addingNote, setAddingNote] = useState(false);
  const [group, setGroup] = useState<SlotGroupKey | null>(null);
  const [step, setStep] = useState<Step>("when");
  const [direction, setDirection] = useState(1);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<BookingValues>({
    resolver: zodResolver(bookingSchema),
    mode: "onSubmit",
    reValidateMode: "onSubmit",
    shouldFocusError: false,
    defaultValues: {
      date: "",
      time: "",
      party_size: 2,
      guest_name: "",
      guest_phone: "",
      country: "GB",
      guest_email: "",
      notes: "",
    },
  });
  const country = useWatch({ control, name: "country" });
  const notes = useWatch({ control, name: "notes" });
  const dial = COUNTRIES.find((c) => c.iso === country)?.dial ?? "44";

  const goTo = (next: Step) => {
    setDirection(STEPS.indexOf(next) >= STEPS.indexOf(step) ? 1 : -1);
    setStep(next);
  };

  const pointer = useRef(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const stepperRef = useRef<HTMLDivElement>(null);

  const lastDay = now ? addMonths(now.date, 12) : null;
  const [monthOffset, setMonthOffset] = useState(0);

  const describe = useCallback(
    (iso: string): CalendarDay => {
      const fmt = (opts: Intl.DateTimeFormatOptions) =>
        new Intl.DateTimeFormat(restaurant.locale, {
          ...opts,
          timeZone: "UTC",
        }).format(new Date(`${iso}T12:00:00Z`));
      const hours = hoursFor(restaurant, iso);
      const inRange = !!(now && lastDay && iso >= now.date && iso <= lastDay);
      return {
        iso,
        isToday: iso === now?.date,
        inRange,
        weekday: fmt({ weekday: "short" }),
        day: fmt({ day: "numeric" }),
        month: fmt({ month: "short" }),
        long: fmt({
          weekday: "long",
          day: "numeric",
          month: "long",
          ...(now && iso.slice(0, 4) !== now.date.slice(0, 4)
            ? { year: "numeric" }
            : {}),
        }),
        hours:
          hours && !hours.closed && hours.open && hours.close
            ? `${hours.open} – ${hours.close}`
            : null,
        open: inRange && !!now && slotsFor(restaurant, iso, now).length > 0,
      };
    },
    [restaurant, now, lastDay],
  );

  const monthStart = now
    ? addMonths(`${now.date.slice(0, 7)}-01`, monthOffset)
    : null;

  const days = useMemo(() => {
    if (!monthStart) return [];
    const out: CalendarDay[] = [];
    let iso = monthStart;
    for (; iso.slice(0, 7) === monthStart.slice(0, 7); iso = addDays(iso, 1))
      out.push(describe(iso));
    // The mobile strip always offers at least 14 bookable days.
    for (
      let missing = 14 - out.filter((d) => d.inRange).length;
      missing > 0;
      missing--, iso = addDays(iso, 1)
    ) {
      const d = describe(iso);
      if (!d.inRange) break;
      out.push({ ...d, stripOnly: true });
    }
    return out;
  }, [monthStart, describe]);

  const monthLabel = monthStart
    ? new Intl.DateTimeFormat(restaurant.locale, {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }).format(new Date(`${monthStart}T12:00:00Z`))
    : "";

  const weekdayHeads = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) =>
        new Intl.DateTimeFormat(restaurant.locale, {
          weekday: "short",
          timeZone: "UTC",
        }).format(new Date(`${addDays("2024-01-01", i)}T12:00:00Z`)),
      ),
    [restaurant.locale],
  );

  const firstOpen = useMemo(() => {
    if (!now || !lastDay) return null;
    for (let iso = now.date; iso <= lastDay; iso = addDays(iso, 1))
      if (slotsFor(restaurant, iso, now).length) return iso;
    return null;
  }, [restaurant, now, lastDay]);

  const date = pickedDate ?? firstOpen;
  const day = useMemo(() => (date ? describe(date) : null), [date, describe]);
  const slots = useMemo(
    () => (date && now ? slotsFor(restaurant, date, now) : []),
    [restaurant, date, now],
  );
  const groups = useMemo(
    () =>
      SLOT_GROUPS.map((g, i) => {
        const from = i ? SLOT_GROUPS[i - 1].until : Number.NEGATIVE_INFINITY;
        return {
          key: g.key,
          items: slots.filter((s) => s.minutes >= from && s.minutes < g.until),
        };
      }).filter((g) => g.items.length),
    [slots],
  );
  const activeGroup =
    groups.find((g) => g.key === group) ??
    groups.find((g) => g.items.some((s) => s.value === time)) ??
    groups.find((g) => g.key === "evening") ??
    groups[0] ??
    null;

  const slot = slots.find((s) => s.value === time) ?? null;
  const timeLabel = slot?.label ?? null;
  const late = !!slot?.value.endsWith("+1");

  useEffect(() => {
    onPick?.({ date, time: timeLabel, late, guests, sent: false });
  }, [onPick, date, timeLabel, late, guests]);

  const mounted = useRef(true);
  // biome-ignore lint/correctness/useExhaustiveDependencies: refocus the panel whenever the step changes
  useEffect(() => {
    if (mounted.current) {
      mounted.current = false;
      return;
    }
    panelRef.current?.focus({ preventScroll: true });
  }, [step]);

  const invalid = (name: FieldName) => ({
    "aria-invalid": !!errors[name] || undefined,
    "aria-describedby": errors[name]?.message?.trim()
      ? `${name}-error`
      : undefined,
  });

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    setValue("date", date ?? "");
    setValue("time", time ?? "");
    setValue("party_size", guests);
    void handleSubmit(
      () => {
        // Booking is out of scope: hand off to the local reservation route.
        startTransition(() => router.push(ROUTES.reservation));
      },
      (errs) => {
        const target = stepForErrors(errs);
        if (target && target !== step) {
          setDirection(-1);
          setStep(target);
        }
      },
    )(event);
  };

  const stepIndex = STEPS.indexOf(step);

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      onPointerDownCapture={() => {
        pointer.current = true;
      }}
      onKeyDownCapture={() => {
        pointer.current = false;
      }}
      className="relative flex h-full min-w-0 flex-col overflow-clip"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-32 size-[26rem] rounded-full bg-gold/[0.13] blur-[80px]"
      />
      <Temple className="pointer-events-none absolute -bottom-10 -right-8 h-56 text-paper/[0.035]" />
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
        className="absolute -left-[9999px] size-px opacity-0"
      />
      <div className="relative px-5 pt-7 sm:px-9 sm:pt-9">
        <AnimatePresence mode="wait" initial={false}>
          <motion.h3
            key={step}
            initial={!reduced && { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={
              reduced
                ? undefined
                : { opacity: 0, y: -10, transition: { duration: 0.14 } }
            }
            transition={{ duration: 0.5, ease: EASE }}
            className="font-poster text-[clamp(2.3rem,4.8vw,3.7rem)] leading-[0.95] text-paper"
          >
            {FORM.heading[step][0]}{" "}
            <span className="text-gold">{FORM.heading[step][1]}</span>
          </motion.h3>
        </AnimatePresence>
        <div className="@container mt-6 flex divide-x divide-dashed divide-paper/20 border-y border-dashed border-paper/20">
          <SummaryField
            name="guests"
            label={FORM.fields.guests}
            value={String(guests)}
            blank=""
            asking={false}
            onClick={() => {
              if (step !== "when") goTo("when");
              requestAnimationFrame(() =>
                stepperRef.current
                  ?.querySelector<HTMLButtonElement>("button:last-of-type")
                  ?.focus(),
              );
            }}
            still={reduced}
          />
          <SummaryField
            name="date"
            label={FORM.fields.date}
            value={day ? `${day.weekday} ${day.day}` : null}
            tail={day?.month}
            spoken={day?.long}
            blank="–"
            asking={step === "when" && !day}
            grow
            onClick={() => goTo("when")}
            still={reduced}
          />
          <SummaryField
            name="time"
            label={FORM.fields.time}
            value={slot?.label ?? null}
            blank={FORM.fields.blank}
            asking={step === "when" && !!day}
            onClick={() => goTo("when")}
            still={reduced}
          />
        </div>
        <div className="mt-6 flex items-center gap-4">
          <span aria-hidden className="relative h-px flex-1 bg-paper/15">
            <motion.span
              className="absolute inset-y-0 left-0 -my-px h-[3px] rounded-full bg-gold"
              initial={false}
              animate={{ width: `${((stepIndex + 1) / STEPS.length) * 100}%` }}
              transition={{ duration: reduced ? 0 : 0.6, ease: EASE }}
            />
          </span>
          <span className="label shrink-0 text-paper/45">
            <span className="text-gold">
              {String(stepIndex + 1).padStart(2, "0")}
            </span>
            {" / "}
            {String(STEPS.length).padStart(2, "0")}
          </span>
        </div>
      </div>
      <div
        ref={panelRef}
        tabIndex={-1}
        className="focus-rule relative flex min-w-0 flex-1 flex-col px-5 pb-6 pt-6 sm:px-9 sm:pb-8"
      >
        <LayoutGroup id={layoutId}>
          <AnimatePresence mode="wait" initial={false} custom={direction}>
            <motion.div
              key={step}
              custom={direction}
              initial={!reduced && { opacity: 0, x: 28 * direction }}
              animate={{ opacity: 1, x: 0 }}
              exit={
                reduced
                  ? undefined
                  : {
                      opacity: 0,
                      x: -28 * direction,
                      transition: { duration: 0.16 },
                    }
              }
              transition={{ duration: 0.45, ease: EASE }}
              className="@container mb-6 min-w-0"
            >
              {step === "when" ? (
                <div className="grid grid-cols-[minmax(0,1fr)] gap-8 @min-[40rem]:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] @min-[40rem]:gap-10">
                  <div className="@container min-w-0">
                    <SectionLabel>{FORM.guestsLabel}</SectionLabel>
                    {/* biome-ignore lint/a11y/useSemanticElements: matches the reference markup */}
                    <div
                      ref={stepperRef}
                      role="group"
                      aria-label={FORM.guests}
                      aria-describedby={
                        errors.party_size?.message?.trim()
                          ? "party_size-error"
                          : undefined
                      }
                      className="mb-7 flex items-center gap-4"
                    >
                      <button
                        type="button"
                        aria-label="One fewer guest"
                        disabled={guests <= 1}
                        onClick={() => setGuests((g) => Math.max(1, g - 1))}
                        className={STEPPER}
                      >
                        −
                      </button>
                      <span
                        className="flex min-w-[5.5rem] items-baseline justify-center gap-2"
                        aria-live="polite"
                      >
                        <span className="inline-block overflow-hidden">
                          <motion.span
                            key={guests}
                            initial={!reduced && { y: "60%", opacity: 0 }}
                            animate={{ y: "0%", opacity: 1 }}
                            transition={{ duration: 0.35, ease: EASE }}
                            className="font-poster inline-block text-[3rem] leading-[0.9] text-gold"
                          >
                            {guests}
                          </motion.span>
                        </span>
                        <span className="label text-paper/55">
                          {guests === 1 ? "guest" : "guests"}
                        </span>
                      </span>
                      <button
                        type="button"
                        aria-label="One more guest"
                        disabled={guests >= 20}
                        onClick={() => setGuests((g) => Math.min(20, g + 1))}
                        className={STEPPER}
                      >
                        +
                      </button>
                    </div>
                    <FieldError id="party_size-error">
                      {errors.party_size?.message}
                    </FieldError>
                    <SectionLabel>{FORM.day}</SectionLabel>
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        aria-label={FORM.prevMonth}
                        disabled={monthOffset <= 0}
                        onClick={() =>
                          setMonthOffset((m) => Math.max(0, m - 1))
                        }
                        className={MONTH_BUTTON}
                      >
                        <svg aria-hidden viewBox="0 0 24 24" className="size-5">
                          <path
                            d="m15 6-6 6 6 6"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </button>
                      <p
                        aria-live="polite"
                        className="font-poster text-center text-[1.6rem] leading-none text-paper"
                      >
                        {monthLabel}
                      </p>
                      <button
                        type="button"
                        aria-label={FORM.nextMonth}
                        disabled={monthOffset >= 12}
                        onClick={() =>
                          setMonthOffset((m) => Math.min(12, m + 1))
                        }
                        className={MONTH_BUTTON}
                      >
                        <svg aria-hidden viewBox="0 0 24 24" className="size-5">
                          <path
                            d="m9 6 6 6-6 6"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </button>
                    </div>
                    <div
                      aria-hidden
                      className="mb-1.5 hidden grid-cols-7 gap-1.5 @min-[20rem]:grid"
                    >
                      {weekdayHeads.map((w) => (
                        <span
                          key={w}
                          className="label text-center text-paper/40"
                        >
                          {w}
                        </span>
                      ))}
                    </div>
                    <div className="relative -mx-5 @min-[20rem]:mx-0">
                      <div
                        key={monthStart ?? "none"}
                        role="radiogroup"
                        aria-label={`${FORM.day} ${monthLabel}`}
                        aria-describedby={
                          errors.date?.message?.trim()
                            ? "date-error"
                            : undefined
                        }
                        className="no-scrollbar flex snap-x gap-2.5 overflow-x-auto px-5 pb-2 pt-1 @min-[20rem]:grid @min-[20rem]:grid-cols-7 @min-[20rem]:gap-1.5 @min-[20rem]:overflow-visible @min-[20rem]:p-0"
                      >
                        {days.length > 0
                          ? Array.from(
                              {
                                length:
                                  (new Date(
                                    `${days[0].iso}T12:00:00Z`,
                                  ).getUTCDay() +
                                    6) %
                                  7,
                              },
                              (_, i) => (
                                <span
                                  // biome-ignore lint/suspicious/noArrayIndexKey: static leading blanks, as in the reference
                                  key={`lead-${i}`}
                                  aria-hidden
                                  className="hidden @min-[20rem]:block"
                                />
                              ),
                            )
                          : null}
                        {days.length === 0
                          ? Array.from({ length: 35 }, (_, i) => (
                              <span
                                // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton cells, as in the reference
                                key={i}
                                aria-hidden
                                className="h-[5.75rem] w-[4.4rem] shrink-0 rounded-2xl bg-paper/5 @min-[20rem]:h-[3.4rem] @min-[20rem]:w-auto @min-[20rem]:rounded-xl"
                              />
                            ))
                          : days.map((d) => {
                              const on = d.iso === date;
                              const id = radioId("day", d.iso);
                              return d.inRange ? (
                                <span
                                  key={d.iso}
                                  className={`relative shrink-0 snap-start @min-[20rem]:shrink ${d.stripOnly ? "@min-[20rem]:hidden" : ""}`}
                                >
                                  <input
                                    id={id}
                                    type="radio"
                                    name="_day"
                                    className="peer sr-only"
                                    checked={on}
                                    disabled={!d.open}
                                    onChange={() => {
                                      if (d.iso !== date) setTime(null);
                                      setPickedDate(d.iso);
                                      setGroup(null);
                                    }}
                                  />
                                  <label
                                    htmlFor={id}
                                    aria-label={`${d.long}${d.open ? (d.hours ? `, ${FORM.open.toLowerCase()} ${d.hours}` : "") : `, ${FORM.closed}`}`}
                                    className={`relative flex h-[5.75rem] w-[4.4rem] flex-col items-center justify-center rounded-2xl border transition-[border-color,color,transform] duration-300 @min-[20rem]:h-[3.4rem] @min-[20rem]:w-auto @min-[20rem]:rounded-xl ${PEER_RING} ${d.open ? "cursor-pointer border-paper/15 hover:-translate-y-0.5 hover:border-gold/70" : "cursor-not-allowed border-dashed border-paper/10 text-paper/25"} ${on ? "border-transparent text-ink" : d.open ? "text-paper" : ""}`}
                                  >
                                    {on ? (
                                      <motion.span
                                        layoutId="day-on"
                                        transition={{
                                          duration: reduced ? 0 : 0.45,
                                          ease: EASE,
                                        }}
                                        className="absolute inset-0 rounded-2xl bg-gold shadow-[0_12px_30px_-12px_rgba(242,205,109,0.8)] @min-[20rem]:rounded-xl"
                                      />
                                    ) : null}
                                    <span
                                      className={`label relative @min-[20rem]:hidden ${on ? "text-ink/75" : d.open ? "text-paper/50" : ""}`}
                                    >
                                      {d.isToday ? FORM.today : d.weekday}
                                    </span>
                                    <span
                                      className={`font-poster relative mt-1 text-[2.1rem] leading-none @min-[20rem]:mt-0 @min-[20rem]:text-[1.7rem] ${d.open ? "" : "line-through decoration-1"}`}
                                    >
                                      {d.day}
                                    </span>
                                    <span
                                      className={`label relative mt-1.5 @min-[20rem]:hidden ${on ? "text-ink/65" : d.open ? "text-paper/40" : ""}`}
                                    >
                                      {d.open ? d.month : FORM.closed}
                                    </span>
                                    {d.isToday ? (
                                      <span
                                        aria-hidden
                                        className={`absolute bottom-[0.3rem] hidden size-1 rounded-full @min-[20rem]:block ${on ? "bg-ink" : "bg-gold"}`}
                                      />
                                    ) : null}
                                  </label>
                                </span>
                              ) : (
                                <span
                                  key={d.iso}
                                  aria-hidden
                                  className="hidden h-[3.4rem] items-center justify-center font-poster text-[1.7rem] leading-none text-paper/15 @min-[20rem]:flex"
                                >
                                  {d.day}
                                </span>
                              );
                            })}
                      </div>
                      <span
                        aria-hidden
                        className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-linear-to-l from-navy-deep to-transparent @min-[20rem]:hidden"
                      />
                    </div>
                    <FieldError id="date-error">
                      {errors.date?.message}
                    </FieldError>
                  </div>
                  <div className="@container min-w-0">
                    <SectionLabel>{FORM.time}</SectionLabel>
                    {day ? (
                      <p className="-mt-1 mb-3 text-[0.95rem] text-paper/70">
                        <span className="text-paper">{day.long}</span>
                        {day.hours ? (
                          <>
                            <span aria-hidden className="mx-2 text-gold">
                              ·
                            </span>
                            <span className="whitespace-nowrap">
                              {FORM.open.toLowerCase()} {day.hours}
                            </span>
                          </>
                        ) : null}
                      </p>
                    ) : null}
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.div
                        key={date ?? "none"}
                        initial={!reduced && { opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={
                          reduced
                            ? undefined
                            : { opacity: 0, transition: { duration: 0.12 } }
                        }
                        transition={{ duration: 0.45, ease: EASE }}
                      >
                        {date && activeGroup ? (
                          <>
                            {groups.length > 1 ? (
                              <div className="-mx-1 mb-3 flex flex-wrap gap-1 px-1">
                                {groups.map((g) => {
                                  const on = g.key === activeGroup.key;
                                  return (
                                    <button
                                      key={g.key}
                                      type="button"
                                      aria-pressed={on}
                                      onClick={() => setGroup(g.key)}
                                      className={`label relative shrink-0 rounded-full px-3 py-2.5 transition-colors duration-300 ${on ? "text-ink" : "text-paper/55 hover:text-paper"}`}
                                    >
                                      {on ? (
                                        <motion.span
                                          layoutId="group-on"
                                          transition={{
                                            duration: reduced ? 0 : 0.4,
                                            ease: EASE,
                                          }}
                                          className="absolute inset-0 rounded-full bg-paper"
                                        />
                                      ) : null}
                                      <span className="relative">
                                        {FORM.groups[g.key]}
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            ) : null}
                            <div
                              role="radiogroup"
                              aria-label={`${FORM.time} ${FORM.groups[activeGroup.key]}`}
                              aria-describedby={
                                errors.time?.message?.trim()
                                  ? "time-error"
                                  : undefined
                              }
                              className="grid grid-cols-4 gap-2 @min-[30rem]:grid-cols-6"
                            >
                              {activeGroup.items.map((s, i) => {
                                const on = s.value === time;
                                const id = radioId("t", s.value);
                                const advance = () => {
                                  setPickedDate(date);
                                  if (pointer.current) goTo("who");
                                };
                                return (
                                  <motion.span
                                    key={s.value}
                                    className="relative"
                                    initial={!reduced && { opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{
                                      duration: 0.35,
                                      ease: EASE,
                                      delay: reduced ? 0 : 0.02 * i,
                                    }}
                                  >
                                    <input
                                      id={id}
                                      type="radio"
                                      name="_time"
                                      className="peer sr-only"
                                      checked={on}
                                      onChange={() => {
                                        setTime(s.value);
                                        advance();
                                      }}
                                      onClick={() => {
                                        if (on) advance();
                                      }}
                                    />
                                    <label
                                      htmlFor={id}
                                      className={`relative flex min-h-12 cursor-pointer items-center justify-center rounded-xl border text-[1rem] tabular-nums transition-[border-color,color,transform] duration-300 ${PEER_RING} ${on ? "border-transparent font-semibold text-ink" : "border-paper/15 text-paper hover:-translate-y-0.5 hover:border-gold/70"}`}
                                    >
                                      {on ? (
                                        <motion.span
                                          layoutId="time-on"
                                          transition={{
                                            duration: reduced ? 0 : 0.4,
                                            ease: EASE,
                                          }}
                                          className="absolute inset-0 rounded-xl bg-gold shadow-[0_12px_28px_-12px_rgba(242,205,109,0.8)]"
                                        />
                                      ) : null}
                                      <span
                                        aria-hidden
                                        className="absolute -left-[6px] top-1/2 size-3 -translate-y-1/2 rounded-full bg-navy-deep"
                                      />
                                      <span
                                        aria-hidden
                                        className="absolute -right-[6px] top-1/2 size-3 -translate-y-1/2 rounded-full bg-navy-deep"
                                      />
                                      <span className="relative">
                                        {s.label}
                                      </span>
                                    </label>
                                  </motion.span>
                                );
                              })}
                            </div>
                          </>
                        ) : (
                          <p className="rounded-2xl border border-dashed border-paper/15 px-4 py-8 text-center text-[0.95rem] text-paper/55">
                            {date ? FORM.noTimes : FORM.pickDay}
                          </p>
                        )}
                      </motion.div>
                    </AnimatePresence>
                    <FieldError id="time-error">
                      {errors.time?.message}
                    </FieldError>
                  </div>
                </div>
              ) : (
                <fieldset className="min-w-0">
                  <legend className="sr-only">{FORM.who}</legend>
                  <SectionLabel>{FORM.who}</SectionLabel>
                  <div className="grid grid-cols-1 gap-x-8 gap-y-6 pt-2 sm:grid-cols-2">
                    <Field
                      id="guest_name"
                      label={FORM.name}
                      error={errors.guest_name?.message}
                    >
                      <input
                        id="guest_name"
                        autoComplete="name"
                        required
                        maxLength={100}
                        className={FIELD_FULL}
                        {...register("guest_name")}
                        {...invalid("guest_name")}
                      />
                    </Field>
                    <Field
                      id="guest_email"
                      label={FORM.email}
                      hint={FORM.emailHint}
                      error={errors.guest_email?.message}
                    >
                      <input
                        id="guest_email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        autoCapitalize="none"
                        spellCheck={false}
                        maxLength={254}
                        className={FIELD_FULL}
                        {...register("guest_email")}
                        {...invalid("guest_email")}
                        aria-describedby={
                          errors.guest_email?.message?.trim()
                            ? "guest_email-error"
                            : "guest_email-hint"
                        }
                      />
                    </Field>
                    <div className="sm:col-span-2">
                      <Field
                        id="guest_phone"
                        label={FORM.mobile}
                        hint={FORM.mobileHint}
                        error={errors.guest_phone?.message}
                      >
                        <span className="mt-1 flex items-end gap-3">
                          <span className="group/cc relative shrink-0">
                            <span
                              aria-hidden
                              className="flex items-center gap-1.5 border-b-2 border-paper/20 pb-2 pt-1 text-[1.2rem] text-paper transition-colors group-hover/cc:border-paper/40 group-focus-within/cc:border-gold"
                            >
                              <span className="text-[1.15rem] leading-none">
                                {flag(country)}
                              </span>
                              <span className="tabular-nums">+{dial}</span>
                              <svg
                                viewBox="0 0 24 24"
                                className="size-4 text-paper/50"
                              >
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
                            <select
                              aria-label={FORM.countryCode}
                              value={country}
                              onChange={(e) =>
                                setValue("country", e.target.value)
                              }
                              className="focus-rule absolute inset-0 h-full w-full cursor-pointer opacity-0"
                            >
                              {COUNTRIES.map((c) => (
                                <option key={c.iso} value={c.iso}>
                                  {flag(c.iso)} {c.name} (+{c.dial})
                                </option>
                              ))}
                            </select>
                          </span>
                          <input
                            id="guest_phone"
                            type="tel"
                            inputMode="tel"
                            autoComplete="tel-national"
                            required
                            maxLength={30}
                            className={`min-w-0 flex-1 ${FIELD}`}
                            {...register("guest_phone")}
                            {...invalid("guest_phone")}
                            aria-describedby={
                              errors.guest_phone?.message?.trim()
                                ? "guest_phone-error"
                                : "guest_phone-hint"
                            }
                          />
                        </span>
                      </Field>
                    </div>
                    <div className="sm:col-span-2">
                      {addingNote || notes || errors.notes ? (
                        <Field
                          id="notes"
                          label={FORM.notes}
                          error={errors.notes?.message}
                        >
                          <textarea
                            id="notes"
                            rows={2}
                            maxLength={500}
                            placeholder={FORM.notesHint}
                            className={`${FIELD_FULL} resize-none`}
                            {...register("notes")}
                            {...invalid("notes")}
                          />
                        </Field>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setAddingNote(true)}
                          className="label inline-flex min-h-11 items-center gap-2 text-paper/55 transition-colors hover:text-gold"
                        >
                          <span
                            aria-hidden
                            className="flex size-6 items-center justify-center rounded-full border border-current text-base leading-none"
                          >
                            +
                          </span>
                          {FORM.addNote}
                        </button>
                      )}
                    </div>
                  </div>
                </fieldset>
              )}
            </motion.div>
          </AnimatePresence>
        </LayoutGroup>
        <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-dashed border-paper/20 pt-5">
          {step === "who" ? (
            <>
              <button
                type="button"
                onClick={() => goTo("when")}
                className="label inline-flex min-h-11 items-center gap-2 text-paper/55 transition-colors hover:text-paper"
              >
                <span aria-hidden>←</span> {FORM.back}
              </button>
              <button
                type="submit"
                disabled={pending}
                className="pill pill-gold ml-auto min-h-14 justify-center px-8 text-[1.05rem] disabled:opacity-60 max-sm:w-full"
              >
                {pending ? FORM.sending : FORM.submit}
                {pending ? null : <span aria-hidden>→</span>}
              </button>
              <p className="w-full text-sm text-paper/50 sm:text-right">
                {FORM.reassure}
              </p>
            </>
          ) : time ? (
            <button
              type="button"
              onClick={() => goTo("who")}
              className="pill ml-auto min-h-12 border border-gold/60 px-6 text-gold transition-colors hover:bg-gold hover:text-ink"
            >
              {FORM.next} <span aria-hidden>→</span>
            </button>
          ) : (
            <p className="flex min-h-12 items-center gap-2.5 text-sm text-paper/50">
              <span aria-hidden className="size-1.5 rounded-full bg-gold" />
              {FORM.pickTime}
            </p>
          )}
        </div>
      </div>
    </form>
  );
}
