"use client";

import { useReducedMotion } from "framer-motion";
import { useMemo } from "react";
import type { SiteData } from "@/data/site";
import { useIsWide } from "@/hooks/use-is-wide";
import { pickDishes, TABLE_SLOTS } from "./table/constants";
import { NarrowTable } from "./table/narrow";
import { StillTable } from "./table/still";
import { WideTable } from "./table/wide";

/** "A table that never empties." — plates fill a tabletop as you scroll (`e3`). */
export function TableSection({ data }: { data: SiteData }) {
  const reduced = useReducedMotion() ?? false;
  const wide = useIsWide();
  const picks = useMemo(
    () => pickDishes(data.menu, TABLE_SLOTS.length),
    [data.menu],
  );
  if (reduced) return <StillTable picks={picks} still />;
  return wide ? <WideTable picks={picks} /> : <NarrowTable picks={picks} />;
}
