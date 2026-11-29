import Link from "next/link";
import { BadgeCheck, Clock3, Cloud, Footprints, Leaf, Sprout } from "lucide-react";
import type { PublicTree } from "@/lib/schemas/trees.schema";
import { EvidenceGallery } from "./evidence-gallery";
import { TreeCheckIn } from "./tree-check-in";
import { TreeMap } from "./tree-map";
import { TreeQr } from "./tree-qr";
import { TreeTimeline } from "./tree-timeline";

/** Public page for one tree. Shows no customer details; owners can check in. */
export function TreePage({ tree, pageUrl }: { tree: PublicTree; pageUrl: string }) {
  const verified = tree.status === "verified";
  const facts = [
    { icon: Sprout, label: "Species", value: tree.species ?? "Chosen at planting" },
    {
      icon: Clock3,
      label: "Planted",
      value: tree.plantedDate
        ? new Date(tree.plantedDate).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
        : "Awaiting planting",
    },
    { icon: Leaf, label: "Planted by", value: tree.plantedBy ?? "EcoGifts planting team" },
    {
      icon: Cloud,
      label: "CO₂ captured (est.)",
      value: tree.co2SequestrationKg !== null ? `${tree.co2SequestrationKg} kg` : "Recorded at verification",
    },
    { icon: Footprints, label: "Confirmed visits", value: String(tree.approvedVisits) },
  ];

  return (
    <main className="customer-content bg-[var(--page)] px-5 pb-16 pt-6 sm:px-8 sm:pt-10 lg:px-[72px]">
      <div className="mx-auto max-w-[1180px]">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Your tree</p>
            <h1 className="mt-2 break-all font-mono text-[26px] font-semibold tracking-wide sm:text-[34px]">{tree.treeId}</h1>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Planted by EcoGifts for a customer’s gift. Follow its story from order to growth.
            </p>
          </div>
          <span
            className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold ${
              verified ? "bg-[#eef4ee] text-[var(--brand)]" : "bg-[#f6efe2] text-[#8a6a2f]"
            }`}
          >
            {verified ? <BadgeCheck aria-hidden="true" size={15} /> : <Clock3 aria-hidden="true" size={15} />}
            {verified ? "Planted & verified" : "Awaiting planting"}
          </span>
        </header>

        <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {facts.map(({ icon: Icon, label, value }) => (
            <div key={label} className="glass-soft rounded-2xl p-3.5">
              <dt className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-[var(--muted)]">
                <Icon aria-hidden="true" size={13} /> {label}
              </dt>
              <dd className="mt-1.5 text-sm font-semibold">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          <div className="flex min-w-0 flex-col gap-6">
            {tree.site ? (
              <TreeMap site={tree.site} />
            ) : (
              <section className="glass-panel rounded-[22px] p-5 text-sm text-[var(--muted)]">
                {verified
                  ? "This tree was recorded before EcoGifts planting sites were added, so no map is available."
                  : "The planting site and map will appear here once the EcoGifts team plants this tree."}
              </section>
            )}
            {tree.photos.length ? (
              <section aria-labelledby="tree-photos-title">
                <h2 id="tree-photos-title" className="serif mb-3 text-2xl">Photos from the planting</h2>
                <EvidenceGallery photos={tree.photos} columns={2} />
              </section>
            ) : null}
          </div>
          <div className="flex min-w-0 flex-col gap-6">
            <TreeTimeline timeline={tree.timeline} />
            {tree.viewer.owner ? (
              <TreeCheckIn treeId={tree.treeId} visits={tree.viewer.visits} planted={Boolean(tree.site) && verified} />
            ) : (
              <p className="glass-soft rounded-2xl p-4 text-sm text-[var(--muted)]">
                Is this your tree? <Link href={`/sign-in?next=${encodeURIComponent(`/trees/${tree.treeId}`)}`} className="font-semibold text-[var(--brand)]">Sign in</Link> to check in when you visit it.
              </p>
            )}
            <TreeQr url={pageUrl} treeId={tree.treeId} />
          </div>
        </div>
      </div>
    </main>
  );
}
