"use client";

import { useEffect, useState } from "react";

export function useIsWide(query = "(min-width: 1024px)"): boolean {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const mql = window.matchMedia(query);
    const update = () => setMatches(mql.matches);
    const id = window.setTimeout(update, 0);
    mql.addEventListener("change", update);
    return () => {
      window.clearTimeout(id);
      mql.removeEventListener("change", update);
    };
  }, [query]);
  return matches;
}
