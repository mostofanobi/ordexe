import HeroTransition from "@/components/hero-transition";
import FeaturesSection from "@/components/features-section";
import StepsSection from "@/components/steps-section";
import PricingSection from "@/components/pricing-section";

export default function Home() {
  return (
    <main>
      <HeroTransition />
      <FeaturesSection />
      <StepsSection />
      <PricingSection />
    </main>
  );
}
