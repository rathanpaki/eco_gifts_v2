import { BadgeCheck, Footprints, ShoppingBag, Sprout, TrendingUp } from "lucide-react";
import type { PublicTree } from "@/lib/schemas/trees.schema";

const icons = { ordered: ShoppingBag, planted: Sprout, verified: BadgeCheck, update: TrendingUp, visit: Footprints };

export function TreeTimeline({ timeline }: { timeline: PublicTree["timeline"] }) {
  return (
    <section aria-labelledby="tree-timeline-title" className="glass-panel rounded-[22px] p-4 sm:p-6">
      <h2 id="tree-timeline-title" className="serif text-2xl">Tree timeline</h2>
      <ol className="mt-5 grid gap-0">
        {timeline.map((entry, index) => {
          const Icon = icons[entry.type];
          return (
            <li key={entry.id} className="relative grid grid-cols-[36px_minmax(0,1fr)] gap-3 pb-5 last:pb-0">
              {index < timeline.length - 1 ? (
                <span aria-hidden="true" className="absolute left-[17px] top-9 h-[calc(100%-36px)] w-0.5 bg-[#d5e0d5]" />
              ) : null}
              <span className="grid size-9 place-items-center rounded-full bg-[#eef4ee] text-[var(--brand)]">
                <Icon aria-hidden="true" size={17} />
              </span>
              <div className="min-w-0 pt-1">
                <p className="text-sm font-semibold">{entry.title}</p>
                <p className="text-xs text-[var(--muted)]">
                  {new Date(entry.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
                </p>
                {entry.note ? <p className="mt-1 text-sm leading-6">{entry.note}</p> : null}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
