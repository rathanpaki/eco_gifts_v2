"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Footprints } from "lucide-react";
import { checkInTree } from "@/services/trees.service";
import type { PublicTree } from "@/lib/schemas/trees.schema";

const statusLabel = { pending: "Waiting for EcoGifts to confirm", approved: "Confirmed", rejected: "Not confirmed" } as const;

/**
 * Owner check-in: type the code printed on the site sign. Sharing location is
 * optional; when allowed, the distance helps the admin confirm the visit.
 */
export function TreeCheckIn({ treeId, visits, planted }: { treeId: string; visits: PublicTree["viewer"]["visits"]; planted: boolean }) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [shareLocation, setShareLocation] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  const [done, setDone] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError(undefined);
    try {
      const position = shareLocation ? await currentPosition() : null;
      await checkInTree(treeId, { code: code.trim(), ...(position ?? {}) });
      setDone(true);
      setCode("");
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The check-in could not be saved.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section aria-labelledby="tree-visit-title" className="glass-panel rounded-[22px] p-4 sm:p-6">
      <h2 id="tree-visit-title" className="serif flex items-center gap-2 text-2xl">
        <Footprints aria-hidden="true" size={20} className="text-[var(--brand)]" /> Visited your tree?
      </h2>
      {!planted ? (
        <p className="mt-2 text-sm text-[var(--muted)]">You can check in once your tree has been planted and verified.</p>
      ) : (
        <form onSubmit={submit} className="mt-3 grid gap-3">
          <p className="text-sm text-[var(--muted)]">Enter the visit code from the sign at the planting site.</p>
          <label className="grid gap-1.5 text-sm font-semibold">
            Visit code
            <input
              value={code}
              onChange={(event) => setCode(event.target.value.toUpperCase())}
              required
              minLength={3}
              maxLength={24}
              autoComplete="off"
              placeholder="e.g. OAK-1234"
              className="min-h-11 rounded-xl border border-[var(--line)] bg-white px-3 font-mono text-base font-normal uppercase tracking-wider"
            />
          </label>
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" checked={shareLocation} onChange={(event) => setShareLocation(event.target.checked)} className="mt-0.5 size-4 accent-[var(--brand)]" />
            <span>Share my location once to help confirm the visit <span className="text-[var(--muted)]">(optional)</span></span>
          </label>
          <button type="submit" disabled={pending} className="premium-action min-h-11 rounded-xl bg-[var(--brand)] px-5 text-sm font-semibold text-white disabled:opacity-60">
            {pending ? "Checking in..." : "Check in"}
          </button>
          {done ? <p role="status" className="text-sm text-[var(--brand)]">Thanks for visiting! EcoGifts will confirm your check-in soon.</p> : null}
          {error ? <p role="alert" className="text-sm text-red-700">{error}</p> : null}
        </form>
      )}
      {visits.length ? (
        <ul className="mt-4 grid gap-2 border-t border-[var(--line)] pt-4 text-sm">
          {visits.map((visit) => (
            <li key={visit.date} className="flex justify-between gap-3">
              <span>{new Date(visit.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span>
              <span className="text-[var(--muted)]">{statusLabel[visit.status]}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

/** Asks for location once; resolves null if refused, unsupported or slow. */
function currentPosition(): Promise<{ latitude: number; longitude: number } | null> {
  if (!("geolocation" in navigator)) return Promise.resolve(null);
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (position) => resolve({ latitude: position.coords.latitude, longitude: position.coords.longitude }),
      () => resolve(null),
      { enableHighAccuracy: false, maximumAge: 60_000, timeout: 10_000 },
    );
  });
}
