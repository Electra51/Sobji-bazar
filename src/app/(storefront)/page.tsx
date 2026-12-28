import CategorySection from "@/components/home/CategorySection";
import CleaningEssentialsSection from "@/components/home/CleaningEssentialsSection";
import DailyGroceryDealSection from "@/components/home/DailyGroceryDealSection";
import DailyNecessitiesSection from "@/components/home/DailyNecessitiesSection";
import DealOfWeekSection from "@/components/home/DealOfWeekSection";
import FreshVegetablesSection from "@/components/home/FreshVegetablesSection";
import FrozenFoodsSection from "@/components/home/FrozenFoodsSection";
import Hero from "@/components/home/Hero";
import RecommendedSection from "@/components/home/RecommendedSection";
import SecondSection from "@/components/home/SecondSection";
import SpiceSection from "@/components/home/SpiceSection";
import ThirdSection from "@/components/home/ThirdSection";
import TopRatedSection from "@/components/home/TopRatedSection";
import TrustFeaturesSection from "@/components/home/TrustFeaturesSection";

export default function HomePage() {
  return (
    <div className="space-y-16">
      <Hero />
      <CategorySection />

      <TopRatedSection />
      <FreshVegetablesSection />
      <ThirdSection />
      <RecommendedSection />
      <DailyGroceryDealSection />

      <DealOfWeekSection />
      <FrozenFoodsSection />
      <SecondSection />

      <SpiceSection />

      <DailyNecessitiesSection />

      <CleaningEssentialsSection />

      <TrustFeaturesSection />
    </div>
  );
}
