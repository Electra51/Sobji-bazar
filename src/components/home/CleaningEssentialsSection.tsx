import { api, safeApi } from '@/lib/api'
import type { Paginated, Product } from '@/types/api'
import FeaturedCategoryRail from './FeaturedCategoryRail'

const cleaningPattern = /clean|household|detergent|hygiene/i

export default async function CleaningEssentialsSection() {
  const products = await safeApi(() =>
    api.get<Paginated<Product>>('/api/v1/product?limit=50&sort=newest'),
  )

  const all = products?.items ?? []

  if (all.length === 0) {
    return null
  }

  const matched = all.filter(
    (product) =>
      cleaningPattern.test(product.category.name) ||
      cleaningPattern.test(product.category.slug),
  )

  const items = (matched.length > 0 ? matched : all).slice(0, 12)

  return (
    <section className="mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8">
      <div className="text-center">
        <h2 className="text-xl font-bold tracking-wide text-foreground uppercase sm:text-2xl">
          Everyday Cleaning Essentials
        </h2>
      </div>

      <FeaturedCategoryRail
        products={items}
        label="Everyday cleaning essentials products"
      />
    </section>
  )
}
