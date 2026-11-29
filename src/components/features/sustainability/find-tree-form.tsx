"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Search } from "lucide-react";

const TREE_ID = /^TREE-\d{4}-[A-Z0-9]{5,9}$/;

/** Jump to a tree page from the ID on a gift card or certificate. */
export function FindTreeForm() {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string>();

  function submit(event: FormEvent) {
    event.preventDefault();
    const id = value.trim().toUpperCase();
    if (!TREE_ID.test(id)) {
      setError("Enter a Tree ID like TREE-2026-AB12CD34X.");
      return;
    }
    setError(undefined);
    router.push(`/trees/${id}`);
  }

  return (
    <form onSubmit={submit} className="glass-panel rounded-[22px] p-4 sm:p-5">
      <label htmlFor="find-tree" className="text-sm font-semibold">Find your tree</label>
      <p className="mt-1 text-xs text-[var(--muted)]">Enter the Tree ID from your order, gift card or certificate.</p>
      <div className="mt-3 flex gap-2">
        <input
          id="find-tree"
          value={value}
          onChange={(event) => setValue(event.target.value.toUpperCase())}
          placeholder="TREE-2026-…"
          autoComplete="off"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "find-tree-error" : undefined}
          className="min-h-11 min-w-0 flex-1 rounded-xl border border-[var(--line)] bg-white px-3 font-mono text-sm uppercase"
        />
        <button type="submit" className="premium-action inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[var(--brand)] px-4 text-sm font-semibold text-white">
          <Search aria-hidden="true" size={16} /> Find
        </button>
      </div>
      {error ? <p id="find-tree-error" role="alert" className="mt-2 text-xs text-red-700">{error}</p> : null}
    </form>
  );
}
