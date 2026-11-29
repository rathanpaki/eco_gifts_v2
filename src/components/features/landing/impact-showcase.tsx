"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { StoreImage as Image } from "@/components/ui/store-image";
import { CountUp } from "@/components/ui/scroll-reveal";
import { useHydratedReducedMotion } from "@/hooks/use-hydrated-reduced-motion";
import { shouldBypassImageOptimization } from "@/lib/image-source";
import type { EvidencePhoto } from "@/lib/schemas/trees.schema";

const SLIDE_MS = 5500;

export const impactMetrics = [
  ["94%", "Gifts made sustainably", "Independently verified"],
  ["100%", "Recycled packaging", "Zero single-use plastic"],
  ["12,400+", "Eco-contributions", "Trees, carbon, wildlife"],
  ["340kg", "Waste prevented monthly", "Demand-led sourcing"],
] as const;

/**
 * Full-width band of proof photos with the impact numbers floating on top as
 * frosted liquid-glass cards. Photos crossfade by themselves with no visible
 * controls; they hold still while hovered or focused and for reduced motion.
 * Sample images keep their "Illustrative photo" label.
 */
export function ImpactShowcase({ photos }: { photos: EvidencePhoto[] }) {
  const reduced = useHydratedReducedMotion();
  const [index, setIndex] = useState(0);
  const [held, setHeld] = useState(false);
  const count = photos.length;
  const active = count ? index % count : 0;
  const current = photos[active];

  useEffect(() => {
    if (count < 2 || held || reduced) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") setIndex((value) => (value + 1) % count);
    }, SLIDE_MS);
    return () => window.clearInterval(timer);
  }, [count, held, reduced]);

  return (
    // No filter, opacity or transform on this wrapper: any of them would stop
    // the cards' frosted glass from blurring the photo behind them.
    <div
      className="relative mt-8 w-full overflow-hidden bg-[linear-gradient(135deg,#dfe7dc,#f1ece1)] md:mt-12"
      aria-label={count ? "Proof from the field" : undefined}
      role={count ? "region" : undefined}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      {count ? (
        <div className="absolute inset-0">
          {photos.map((photo, slide) => (
            <div
              key={photo.id}
              aria-hidden={slide !== active}
              className={`absolute inset-0 transition-opacity duration-[1200ms] ease-out ${slide === active ? "opacity-100" : "opacity-0"}`}
            >
              <Image
                src={photo.url}
                alt={photo.caption}
                fill
                sizes="100vw"
                unoptimized={shouldBypassImageOptimization(photo.url)}
                className="object-cover"
              />
            </div>
          ))}
          {/* A soft wash so the caption stays readable on any photo. */}
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(20,30,23,.22)_0%,rgba(20,30,23,0)_30%,rgba(20,30,23,0)_62%,rgba(20,30,23,.6)_100%)]" />
        </div>
      ) : null}

      <div className="shell relative flex min-h-[480px] flex-col gap-5 py-6 text-left md:min-h-[600px] md:gap-6 md:py-10">
        {current ? (
          <div className="flex items-start justify-between gap-3">
            <span className="rounded-full bg-black/45 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur-md">
              {current.illustrative ? "Illustrative photo" : "From an EcoGifts planting"}
            </span>
            <Link
              href="/sustainability#proof"
              className="liquid-glass-card inline-flex min-h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold text-[var(--ink)] backdrop-blur-[18px] backdrop-saturate-[1.8]"
            >
              See all proof <ArrowRight aria-hidden="true" size={14} />
            </Link>
          </div>
        ) : null}

        <div className="flex flex-1 items-center">
          <ul className="grid w-full grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
            {impactMetrics.map(([value, label, note]) => (
              <li
                key={label}
                className="liquid-glass-card rounded-[22px] p-3.5 text-center backdrop-blur-[28px] backdrop-saturate-[1.9] backdrop-brightness-[1.06] sm:rounded-[26px] sm:p-6"
              >
                <p className="serif text-[26px] leading-none text-[#22352a] sm:text-[40px]">
                  <CountUp text={value} />
                </p>
                <p className="mt-2 text-xs font-semibold text-[var(--ink)] sm:mt-3 sm:text-sm">{label}</p>
                <p className="mt-1 text-[11px] text-[#3f4a42] sm:text-xs">{note}</p>
              </li>
            ))}
          </ul>
        </div>

        {current ? (
          <div className="text-white">
            <p className="text-sm font-semibold leading-5 drop-shadow sm:text-base">{current.caption}</p>
            <p className="mt-0.5 text-xs text-white/85 drop-shadow">
              {[current.siteName, current.takenAt ? new Date(current.takenAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : null]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
