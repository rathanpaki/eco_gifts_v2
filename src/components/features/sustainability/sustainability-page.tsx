import { ImpactContent } from "./impact-content";
import { ImpactHero } from "./impact-hero";
import { ProofSection } from "./proof-section";

export function SustainabilityPage() {
  return (
    <main>
      <ImpactHero />
      <ProofSection />
      <ImpactContent />
    </main>
  );
}
