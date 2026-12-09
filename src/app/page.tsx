import { Hero } from "@/components/home/hero";
import {
  CtaSection,
  FaqSection,
  FeatureSection,
  HowItWorks,
  PlatformSection,
} from "@/components/home/home-sections";

export default function HomePage() {
  return (
    <div className="flex-1">
      <Hero />
      <PlatformSection />
      <FeatureSection />
      <HowItWorks />
      <FaqSection />
      <CtaSection />
    </div>
  );
}
