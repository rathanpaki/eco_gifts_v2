"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Check, MapPin, X } from "lucide-react";
import { useGrowthUpdate, usePlantingSites, useReviewVisit, useVisits } from "@/hooks/use-admin-trees";
import type { VisitStatus } from "@/lib/schemas/trees.schema";
import { ImpactSubnav } from "./impact-subnav";

const filters: { value: VisitStatus | "all"; label: string }[] = [
  { value: "pending", label: "To review" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "all", label: "All" },
];
const input = "mt-2 min-h-11 w-full rounded-xl border border-[#d9d5ca] bg-white px-3 text-sm font-normal";

/** Review customer check-ins, see each site’s visit code, log growth updates. */
export function VisitsReview() {
  const [status, setStatus] = useState<VisitStatus | "all">("pending");
  const visits = useVisits(status);
  const review = useReviewVisit();
  const sites = usePlantingSites();

  return (
    <section className="flex min-h-screen w-full max-w-[1200px] flex-col gap-6 bg-[#f2efe7] px-6 py-10 text-[#252a26] lg:px-12">
      <header>
        <p className="text-[10px] font-semibold uppercase text-[#3d5540]">Impact reports</p>
        <h1 className="serif mt-1 text-[35px] leading-none">Visits & sites</h1>
        <p className="mt-2 max-w-2xl text-xs text-[#616861]">
          Customers check in at their tree with the code printed on the site sign. Confirm each visit here; approved visits appear on the tree’s page.
        </p>
      </header>
      <ImpactSubnav />

      <div className="rounded-2xl bg-[#faf8f3] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Tree visits</h2>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter visits">
            {filters.map((filter) => (
              <button
                key={filter.value}
                type="button"
                aria-pressed={status === filter.value}
                onClick={() => setStatus(filter.value)}
                className={`min-h-9 rounded-full px-3.5 text-xs font-semibold ${status === filter.value ? "bg-[#3d5540] text-white" : "bg-white text-[#3d5540]"}`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>
        {visits.isPending ? <p className="mt-4 text-sm text-[#616861]">Loading visits…</p> : null}
        {visits.error ? <p role="alert" className="mt-4 text-sm text-red-700">{visits.error.message}</p> : null}
        {visits.data && !visits.data.length ? <p className="mt-4 text-sm text-[#616861]">No visits here yet.</p> : null}
        {visits.data?.length ? (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="text-xs uppercase text-[#727970]">
                <tr><th className="py-2">Tree</th><th>Site</th><th>Customer</th><th>Distance</th><th>Checked in</th><th>Status</th><th className="text-right">Action</th></tr>
              </thead>
              <tbody>
                {visits.data.map((visit) => (
                  <tr key={visit.id} className="border-t border-[#e3e0d8]">
                    <td className="py-3"><Link href={`/trees/${visit.treeId}`} className="font-mono text-xs font-semibold text-[#3d5540] underline">{visit.treeId}</Link></td>
                    <td>{visit.siteName}</td>
                    <td>{visit.customerName ?? visit.customerEmail ?? "Customer"}</td>
                    <td>{visit.distanceMetres === null ? "Not shared" : visit.distanceMetres < 1000 ? `${visit.distanceMetres} m` : `${(visit.distanceMetres / 1000).toFixed(1)} km`}</td>
                    <td>{new Date(visit.createdAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</td>
                    <td className="capitalize">{visit.status}</td>
                    <td className="text-right">
                      {visit.status === "pending" ? (
                        <span className="inline-flex gap-1.5">
                          <button type="button" disabled={review.isPending} onClick={() => review.mutate({ id: visit.id, status: "approved" })} className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-[#3d5540] px-3 text-xs font-semibold text-white"><Check aria-hidden="true" size={14} /> Approve</button>
                          <button type="button" disabled={review.isPending} onClick={() => review.mutate({ id: visit.id, status: "rejected" })} className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-[#d9d5ca] bg-white px-3 text-xs font-semibold"><X aria-hidden="true" size={14} /> Reject</button>
                        </span>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
        {review.error ? <p role="alert" className="mt-3 text-sm text-red-700">{review.error.message}</p> : null}
      </div>

      <div className="rounded-2xl bg-[#faf8f3] p-5">
        <h2 className="text-lg font-bold">Planting sites & visit codes</h2>
        <p className="mt-1 text-xs text-[#616861]">Print each code on the sign at its site. Demo locations for the college project.</p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {sites.data?.map((site) => (
            <li key={site.id} className="rounded-xl border border-[#e3e0d8] bg-white p-4">
              <p className="flex items-center gap-1.5 font-semibold"><MapPin aria-hidden="true" size={15} className="text-[#3d5540]" /> {site.name}</p>
              <p className="text-xs text-[#727970]">{site.region} · {site.latitude.toFixed(4)}, {site.longitude.toFixed(4)}</p>
              <p className="mt-2 text-xs text-[#727970]">Species: {site.species.join(", ")}</p>
              <p className="mt-3 inline-block rounded-lg bg-[#eef4ee] px-3 py-1.5 font-mono text-sm font-bold tracking-wider text-[#3d5540]">{site.visitCode}</p>
            </li>
          ))}
        </ul>
      </div>

      <GrowthUpdateForm />
    </section>
  );
}

function GrowthUpdateForm() {
  const update = useGrowthUpdate();
  const [done, setDone] = useState<string>();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const treeId = String(data.get("treeId") ?? "").trim().toUpperCase();
    const height = Number(data.get("heightCm"));
    await update.mutateAsync({ treeId, note: String(data.get("note") ?? "").trim(), ...(height > 0 ? { heightCm: Math.round(height) } : {}) });
    form.reset();
    setDone(`Update added to ${treeId}.`);
  }

  return (
    <form onSubmit={(event) => void submit(event).catch(() => undefined)} className="grid gap-4 rounded-2xl bg-[#faf8f3] p-5 sm:grid-cols-[1fr_2fr_auto] sm:items-end">
      <h2 className="text-lg font-bold sm:col-span-3">Add a growth update</h2>
      <label className="block text-sm font-semibold">Tree ID<input name="treeId" required pattern="TREE-\d{4}-[A-Za-z0-9]{5,9}" placeholder="TREE-2026-…" className={`${input} font-mono uppercase`} /></label>
      <label className="block text-sm font-semibold">Note<input name="note" required minLength={3} maxLength={300} placeholder="Healthy first leaves after a wet spring" className={input} /></label>
      <label className="block text-sm font-semibold">Height (cm)<input name="heightCm" type="number" min={1} max={5000} className={`${input} sm:w-28`} /></label>
      <div className="flex items-center gap-3 sm:col-span-3">
        <button type="submit" disabled={update.isPending} className="min-h-11 rounded-xl bg-[#3d5540] px-5 text-sm font-semibold text-white disabled:opacity-50">{update.isPending ? "Saving…" : "Add update"}</button>
        {done ? <span role="status" className="text-sm text-[#3d5540]">{done}</span> : null}
        {update.error ? <span role="alert" className="text-sm text-red-700">{update.error.message}</span> : null}
      </div>
    </form>
  );
}
