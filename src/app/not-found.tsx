import type { Metadata } from "next";
import Link from "next/link";
import { Temple } from "@/components/site/temple";
import { ROUTES } from "@/lib/routes";

export const metadata: Metadata = { title: "Page not found | Blue Efes" };

/**
 * Reproduces the reference site's 404 ("This table isn't laid"). The
 * reference uses undefined colour/font tokens (cream, display, accent) that
 * leave its text invisible; they are mapped to paper and the poster font here.
 */
export default function NotFound() {
  return (
    <main id="main">
      <section className="gutter flex min-h-[100svh] flex-col items-center justify-center bg-ink text-center text-paper">
        <Temple className="h-12 text-gold" />
        <p className="eyebrow mt-10 text-paper/50">404</p>
        <h1 className="font-poster mt-4 text-[clamp(2.4rem,7vw,6rem)]">
          This table isn’t laid
        </h1>
        <p className="mt-4 text-[1.3rem] text-paper/60">
          Whatever you were looking for has moved on.
        </p>
        <div className="mt-10 flex gap-3">
          <Link
            className="eyebrow bg-gold px-4 py-3 text-ink"
            href={ROUTES.menu}
          >
            See the menu
          </Link>
          <Link className="eyebrow border border-paper/30 px-4 py-3" href="/">
            Back to the front
          </Link>
        </div>
      </section>
    </main>
  );
}
