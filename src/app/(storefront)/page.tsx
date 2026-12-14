import CategorySection from '@/components/home/CategorySection'
import Hero from '@/components/home/Hero'
import SecondSection from '@/components/home/SecondSection'
import ThirdSection from '@/components/home/ThirdSection'
import VegetableSection from '@/components/home/VegetableSection'

export default function HomePage() {
  return (
    <div className="space-y-16">
      <Hero />
      <CategorySection />
      <SecondSection />
      <VegetableSection />
      <ThirdSection />
    </div>
  )
}
