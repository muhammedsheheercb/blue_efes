# Blue Efes

Replica of the Blue Efes homepage (Next.js App Router, TypeScript, Tailwind CSS v4,
framer-motion, Lenis, Biome).

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build && pnpm start
pnpm lint       # biome check
```

- `src/app/page.tsx` composes the homepage sections from `src/components/sections`.
- `src/data/site.json` is a snapshot of the restaurant data (hours, menu, dishes).
- `src/content/copy.ts` holds the site copy.
- `/menu`, `/order-online`, `/table-booking` and `/reservation` are out of scope and
  return the 404 page (`src/app/not-found.tsx`); `src/lib/routes.ts` maps the original
  menu/ordering/booking links onto them.
- Set `NEXT_PUBLIC_SITE_URL` in production so Open Graph URLs resolve.
