import FeaturesSection from "@/components/features-section";
import StepsSection from "@/components/steps-section";
import PricingSection from "@/components/pricing-section";
import HeroSteps from "@/components/hero";

export default function Home() {
  return (
    <main>
      <HeroSteps />
      <FeaturesSection />
      <StepsSection />
      <PricingSection />
    </main>
  );
}
