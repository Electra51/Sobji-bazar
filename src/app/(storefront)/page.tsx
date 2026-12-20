import CategorySection from '@/components/home/CategorySection'
import DealOfWeekSection from '@/components/home/DealOfWeekSection'
import FreshVegetablesSection from '@/components/home/FreshVegetablesSection'
import Hero from '@/components/home/Hero'
import RecommendedSection from '@/components/home/RecommendedSection'
import SecondSection from '@/components/home/SecondSection'
import ThirdSection from '@/components/home/ThirdSection'

export default function HomePage() {
  return (
    <div className="space-y-16">
      <Hero />
      <CategorySection />
      <SecondSection />
      <FreshVegetablesSection />
      <RecommendedSection />
      <DealOfWeekSection />
      <ThirdSection />
    </div>
  )
}
