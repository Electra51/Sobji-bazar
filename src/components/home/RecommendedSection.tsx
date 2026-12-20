import RecommendedRail from './RecommendedRail'
import { api, safeApi } from '@/lib/api'
import type { Paginated, Product } from '@/types/api'

export default async function RecommendedSection() {
  const products = await safeApi(() =>
    api.get<Paginated<Product>>('/api/v1/product?limit=12&sort=newest'),
  )

  const items = products?.items ?? []

  if (items.length === 0) {
    return null
  }

  return (
    <section className="mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8">
      <div className="text-center">
        <h2 className="text-xl font-bold tracking-wide text-foreground uppercase sm:text-2xl">
          Recommended for you
        </h2>
      </div>

      <RecommendedRail products={items} />
    </section>
  )
}
