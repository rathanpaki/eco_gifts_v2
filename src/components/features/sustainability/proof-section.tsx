import { Suspense } from "react";
import { EvidenceGallery } from "@/components/features/trees/evidence-gallery";
import { getEvidencePhotos } from "@/services/trees.server";
import { ProductGridSkeleton } from "@/components/ui/skeleton";
import { FindTreeForm } from "./find-tree-form";

/** "Proof from the field": how EcoGifts plants, plus the published photos. */
export function ProofSection() {
  return (
    <section id="proof" aria-labelledby="proof-title" className="shell scroll-mt-28 py-12 md:py-16">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-end">
        <div>
          <p className="eyebrow">Proof from the field</p>
          <h2 id="proof-title" className="section-title mt-3">We plant every tree ourselves</h2>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--muted)]">
            When you add tree planting to an order, the EcoGifts team plants it at one of our planting sites, records the
            species and date, and gives it a Tree ID with its own page: a map, a timeline and photos. If you visit, check in
            with the code on the site sign.
          </p>
          <p className="mt-3 max-w-2xl rounded-xl bg-[var(--subtle)] px-3 py-2 text-xs text-[var(--muted)]">
            EcoGifts is a college project: planting sites are demo locations, and any sample image is labelled “Illustrative photo”.
          </p>
        </div>
        <FindTreeForm />
      </div>
      <div className="mt-8">
        <Suspense fallback={<ProductGridSkeleton count={3} columns={3} label="Loading proof photos" />}>
          <ProofPhotos />
        </Suspense>
      </div>
    </section>
  );
}

async function ProofPhotos() {
  const photos = await getEvidencePhotos(24);
  if (!photos.length)
    return (
      <p className="glass-soft rounded-2xl p-6 text-center text-sm text-[var(--muted)]">
        Planting photos will appear here as the EcoGifts team publishes them.
      </p>
    );
  return <EvidenceGallery photos={photos} />;
}
