"use client";

import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-xl border border-[var(--line)] bg-white px-3.5 text-sm font-semibold text-[var(--brand)] print:hidden"
    >
      <Printer aria-hidden="true" size={16} /> Print certificate
    </button>
  );
}
