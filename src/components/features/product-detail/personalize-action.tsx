"use client";

import Link from "next/link";
import { ArrowRight, Check, PenLine } from "lucide-react";

interface PersonalizeActionProps {
  productSlug: string;
  saved: boolean;
  signedIn: boolean;
  onOpen: () => void;
}

/**
 * Personalisation call-to-action. An animated ring circles the button (like a
 * loading indicator) to draw the eye; it settles once a design is saved.
 * Motion stops for visitors who prefer reduced motion.
 */
export function PersonalizeAction(props: PersonalizeActionProps) {
  const content = (
    <span className="personalize-cta-inner flex min-h-[60px] w-full items-center gap-3 px-3.5 py-2.5 text-left">
      <span className="relative grid size-10 shrink-0 place-items-center rounded-full bg-[#eef4ee] text-[var(--brand)]">
        {props.saved ? (
          <Check aria-hidden="true" size={18} />
        ) : (
          <>
            <PenLine aria-hidden="true" size={17} />
            <svg aria-hidden="true" className="personalize-cta-spinner absolute inset-0 size-10" viewBox="0 0 40 40">
              <circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="28 85" />
            </svg>
          </>
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold leading-5 text-[var(--ink)]">
          {props.saved ? "Edit personalization" : "Personalize this gift"}
        </span>
        <span className="block text-xs leading-4 text-[var(--muted)]">
          {props.saved ? "Your design is saved to this gift" : "Add a name, date or message · +£6"}
        </span>
      </span>
      <span className="flex shrink-0 items-center gap-1 rounded-full bg-[var(--brand)] px-3 py-1.5 text-xs font-semibold text-white">
        {props.saved ? "Edit" : "Start"}
        <ArrowRight aria-hidden="true" size={14} />
      </span>
    </span>
  );
  const className = `personalize-cta ${props.saved ? "is-saved" : ""} block w-full`;

  if (!props.signedIn) {
    const next = `/shop/${encodeURIComponent(props.productSlug)}`;
    return (
      <Link href={`/sign-in?next=${encodeURIComponent(next)}`} className={className}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" onClick={props.onOpen} className={className}>
      {content}
    </button>
  );
}
