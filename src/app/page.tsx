import FeaturesGrid from "@/components/features-grid";
import StepsSection from "@/components/steps-section";
import PricingSection from "@/components/pricing-section";
import FaqSection from "@/components/faq-section";
import Footer from "@/components/footer";
import HeroSteps from "@/components/hero";
import HeroTransition from "@/components/hero-transition";
import OrdexeHero from "@/components/hero-new";

export default function Home() {
  return (
    <>
      <main>
        <OrdexeHero />
        {/* <HeroTransition /> */}
        <FeaturesGrid />
        <StepsSection />
        <PricingSection />
        <FaqSection />
      </main>
      <Footer />
    </>
  );
}
