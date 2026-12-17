"use client";

import { useMemo, useSyncExternalStore } from "react";

/** Current time, ticking every `interval` ms. `null` during SSR. */
export function useNow(interval = 60_000): Date | null {
  const tick = useSyncExternalStore(
    (notify) => {
      const id = setInterval(notify, interval);
      return () => clearInterval(id);
    },
    () => Math.floor(Date.now() / interval),
    () => null,
  );
  return useMemo(
    () => (tick === null ? null : new Date(tick * interval)),
    [tick, interval],
  );
}
