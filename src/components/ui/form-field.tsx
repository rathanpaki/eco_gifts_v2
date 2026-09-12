"use client";

import { useId, type InputHTMLAttributes } from "react";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  hint?: string;
  wide?: boolean;
};

export function FormField({ label, error, hint, wide, className = "", ...input }: Props) {
  const id = useId();
  const description = error ?? hint;
  return (
    <div className={wide ? "sm:col-span-2" : ""}>
      <label htmlFor={id} className="text-[13px] font-semibold">{label}</label>
      <input {...input} id={id} aria-invalid={Boolean(error)} aria-describedby={description ? `${id}-help` : undefined}
        className={`mt-2 h-12 w-full rounded-xl border bg-[var(--page)] px-4 text-[15px] outline-none focus:border-[var(--brand)] disabled:text-[var(--muted)] ${error ? "border-red-600" : "border-[var(--line)]"} ${className}`} />
      {description ? <p id={`${id}-help`} role={error ? "alert" : undefined}
        className={`mt-2 text-xs ${error ? "text-red-700" : "text-[var(--muted)]"}`}>{description}</p> : null}
    </div>
  );
}
