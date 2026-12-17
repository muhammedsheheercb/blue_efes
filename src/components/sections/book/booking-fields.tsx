"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { EASE } from "./slots";

interface SummaryFieldProps {
  name: string;
  label: string;
  value: string | null;
  tail?: string;
  spoken?: string;
  blank: string;
  asking: boolean;
  grow?: boolean;
  onClick: () => void;
  still: boolean;
}

/** One cell of the guests / date / time summary strip. */
export function SummaryField({
  name,
  label,
  value,
  tail,
  spoken,
  blank,
  asking,
  grow,
  onClick,
  still,
}: SummaryFieldProps) {
  return (
    <button
      type="button"
      data-field={name}
      onClick={onClick}
      aria-label={`${label}: ${spoken ?? value ?? "not chosen yet"}. Change`}
      className={`group relative min-w-0 cursor-pointer px-3 py-3 text-left transition-colors duration-300 first:pl-0 hover:bg-paper/[0.04] sm:px-5 sm:first:pl-0 ${grow ? "flex-1" : "shrink-0"}`}
    >
      <span className="label block text-paper/45 transition-colors group-hover:text-paper/70">
        {label}
      </span>
      <span className="mt-1.5 flex items-baseline overflow-hidden">
        <motion.span
          key={value ?? "blank"}
          initial={!still && { y: "80%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          transition={{ duration: 0.5, ease: EASE }}
          className={`font-poster block truncate text-[clamp(1.45rem,2.6vw,2.05rem)] uppercase leading-none @max-[15rem]:text-[1.2rem] ${value ? "text-gold" : "text-paper/25"}`}
        >
          {value ?? blank}
          {value && tail ? (
            <span className="hidden @min-[19.5rem]:inline"> {tail}</span>
          ) : null}
        </motion.span>
        {!value && asking ? (
          <span
            aria-hidden
            className="caret-blink ml-1.5 inline-block h-[1.35rem] w-[2px] shrink-0 self-center bg-gold"
          />
        ) : null}
      </span>
    </button>
  );
}

interface FieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}

/** Labelled input wrapper with hint / error line. */
export function Field({ id, label, hint, error, children }: FieldProps) {
  return (
    <label htmlFor={id} className="group block">
      <span className="label block text-paper/50 transition-colors group-focus-within:text-gold">
        {label}
      </span>
      {children}
      {hint && !error?.trim() ? (
        <span id={`${id}-hint`} className="mt-1.5 block text-sm text-paper/45">
          {hint}
        </span>
      ) : null}
      {error?.trim() ? (
        <span
          id={`${id}-error`}
          className="mt-1.5 block text-sm text-[#ff9f8a]"
        >
          {error}
        </span>
      ) : null}
    </label>
  );
}

/** Gold section label followed by a hairline rule. */
export function SectionLabel({
  children,
  aside,
}: {
  children: ReactNode;
  aside?: ReactNode;
}) {
  return (
    <div className="mb-3 flex items-baseline gap-3">
      <span className="label text-gold">{children}</span>
      <span aria-hidden className="h-px flex-1 bg-paper/12" />
      {aside ? <span className="label text-paper/50">{aside}</span> : null}
    </div>
  );
}

/** Error line under a "when" step control. */
export function FieldError({
  id,
  children,
}: {
  id: string;
  children?: string;
}) {
  return children?.trim() ? (
    <p id={id} className="mt-2 text-sm text-[#ff9f8a]">
      {children}
    </p>
  ) : null;
}
