"use client";

import { useRef } from "react";
import { MaskLines } from "@/components/motion/mask-lines";
import { Reveal } from "@/components/motion/reveal";
import { TABLE } from "@/content/copy";
import { type Pick, TABLE_SLOTS } from "./constants";
import { StillPlate } from "./plate";
import { TableDressing } from "./props";
import { Tabletop } from "./tabletop";

/** Reduced-motion layout: a static, fully laid table (`e4`). */
export function StillTable({
  picks,
  still,
}: {
  picks: Pick[];
  still: boolean;
}) {
  const tableRef = useRef<HTMLDivElement>(null);
  return (
    <section id="table" className="gutter pt-4">
      <div className="slab relative overflow-hidden bg-gold px-4 py-12 text-ink sm:px-10 sm:py-16">
        <MaskLines lines={[...TABLE.lines]} className="font-poster t-giant" />
        <Reveal className="mt-6" delay={0.1}>
          <p className="max-w-md text-lg leading-relaxed text-ink/80">
            {TABLE.body}
          </p>
        </Reveal>
        <div className="mt-10">
          <Tabletop
            tableRef={tableRef}
            props={<TableDressing progress={null} />}
            plates={picks.map((pick, i) => (
              <StillPlate
                key={pick.dish.id}
                index={i}
                pick={pick}
                slot={TABLE_SLOTS[i]}
                tableRef={tableRef}
                still={still}
              />
            ))}
          />
        </div>
        <p className="font-poster mt-6 text-[1.6rem] text-navy">
          {TABLE.teaLabel}
        </p>
      </div>
    </section>
  );
}
