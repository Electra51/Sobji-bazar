import CategorySection from "@/components/home/CategorySection";
import BestSellingFeaturedSection from "@/components/home/BestSellingFeaturedSection";
import CleaningEssentialsSection from "@/components/home/CleaningEssentialsSection";
import DailyNecessitiesSection from "@/components/home/DailyNecessitiesSection";
import DealOfWeekSection from "@/components/home/DealOfWeekSection";
import FreshVegetablesSection from "@/components/home/FreshVegetablesSection";
import Hero from "@/components/home/Hero";
import RecommendedSection from "@/components/home/RecommendedSection";
import SecondSection from "@/components/home/SecondSection";
import SnacksSection from "@/components/home/SnacksSection";
import SpiceSection from "@/components/home/SpiceSection";
import ThirdSection from "@/components/home/ThirdSection";
import TopRatedSection from "@/components/home/TopRatedSection";

export default function HomePage() {
  return (
    <div className="space-y-16">
      <Hero />
      <CategorySection />
      <RecommendedSection />
      <SecondSection />
      <ThirdSection />
      <DailyNecessitiesSection />
      <FreshVegetablesSection />

      <DealOfWeekSection />
      <SpiceSection />
      <SnacksSection />
      <CleaningEssentialsSection />
      <TopRatedSection />
      <BestSellingFeaturedSection />
    </div>
  );
}
