import { HeroStage } from "../components/HeroStage";
import { PartnerMarquee } from "../components/PartnerMarquee";
import { BranchPanorama } from "../components/BranchPanorama";
import { ComparisonBento } from "../components/ComparisonBento";
import { ProcessTimeline } from "../components/ProcessTimeline";
import { TestimonialsAndOffice } from "../components/TestimonialsAndOffice";
import { FaqSection } from "../components/FaqSection";
import { ClosingCta } from "../components/ClosingCta";

export function HomePage() {
  return (
    <>
      <HeroStage />
      <PartnerMarquee />
      <BranchPanorama />
      <ComparisonBento />
      <ProcessTimeline />
      <TestimonialsAndOffice />
      <FaqSection />
      <ClosingCta />
    </>
  );
}
