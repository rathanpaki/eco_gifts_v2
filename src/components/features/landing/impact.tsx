import { Suspense } from "react";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { getEvidencePhotos } from "@/services/trees.server";
import { ImpactShowcase } from "./impact-showcase";

export function Impact() {
  return (
    <section id="impact" className="relative py-12 md:py-20">
      <div className="shell text-left md:text-center">
        <ScrollReveal preset="blur-in">
          <p className="eyebrow">Our impact</p>
          <h2 className="section-title mt-3">Numbers that matter</h2>
        </ScrollReveal>
      </div>
      {/* Edge to edge: the photo band spans the full page width. The numbers
          show at once; proof photos stream in behind them. */}
      <Suspense fallback={<ImpactShowcase photos={[]} />}>
        <ImpactWithProof />
      </Suspense>
    </section>
  );
}

async function ImpactWithProof() {
  return <ImpactShowcase photos={await getEvidencePhotos(8)} />;
}
