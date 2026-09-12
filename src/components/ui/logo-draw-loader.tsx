"use client";

import { PremiumLogoMark } from "@/components/ui/premium-logo-mark";
import { useHydratedReducedMotion } from "@/hooks/use-hydrated-reduced-motion";

type LoaderSize = "inline" | "section" | "page";

const sizeClass: Record<LoaderSize, string> = {
  inline: "min-h-24 py-2",
  section: "min-h-[260px] py-8",
  page: "min-h-[calc(100dvh-72px)] px-5 py-12",
};

export function LogoDrawLoader({
  className = "",
  label = "Loading",
  size = "section",
}: {
  className?: string;
  label?: string;
  size?: LoaderSize;
}) {
  const reduced = useHydratedReducedMotion();
  return (
    <div
      aria-label={label}
      aria-live="polite"
      aria-busy="true"
      role="status"
      className={`grid place-items-center ${sizeClass[size]} ${className}`}
    >
      <div className="flex flex-col items-center text-center">
        <PremiumLogoMark reduced={reduced} />
        <p
          className="mt-1 text-xs font-semibold tracking-[0.08em] text-[var(--muted)]"
        >
          {label}
        </p>
      </div>
    </div>
  );
}
