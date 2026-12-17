"use client";

import { usePathname } from "next/navigation";
import { Link } from "next-view-transitions";
import type { AnchorHTMLAttributes } from "react";
import { resolveHref } from "@/lib/routes";

type SiteLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  href: string;
};

/**
 * Link that keeps in-page anchors as plain anchors (handled by Lenis) and
 * routes everything else through the view-transition aware Next.js Link.
 * Booking/ordering destinations are mapped to local routes.
 */
export function SiteLink({ href, ...rest }: SiteLinkProps) {
  const pathname = usePathname();
  const current = pathname === "/index" ? "/" : pathname;
  let target = resolveHref(href);
  if (target.startsWith("#")) {
    if (current !== "/") target = `/${target}`;
  } else {
    const hash = target.indexOf("#");
    if (hash > 0 && target.slice(0, hash) === current)
      target = target.slice(hash);
  }
  if (target.startsWith("#")) return <a href={target} {...rest} />;
  if (/^(https?:|tel:|mailto:)/.test(target))
    return <a href={target} {...rest} />;
  return <Link href={target} {...rest} />;
}
