import { api, safeApi } from '@/lib/api'
import type { Paginated, Product } from '@/types/api'
import FeaturedProductsShowcase from './FeaturedProductsShowcase'

const bySales = (first: Product, second: Product) =>
  (second.reviewCount ?? 0) - (first.reviewCount ?? 0) ||
  (second.averageRating ?? 0) - (first.averageRating ?? 0)

const byRating = (first: Product, second: Product) =>
  (second.averageRating ?? 0) - (first.averageRating ?? 0) ||
  (second.reviewCount ?? 0) - (first.reviewCount ?? 0)

export default async function BestSellingFeaturedSection() {
  const products = await safeApi(() =>
    api.get<Paginated<Product>>('/api/v1/product?limit=12&sort=newest'),
  )

  const items = products?.items ?? []

  if (items.length === 0) {
    return null
  }

  const bestSelling = [...items].sort(bySales).slice(0, 4)
  const rated = [...items].sort(byRating)
  const featured = rated[0]
  const grid = rated.filter((product) => product.id !== featured.id).slice(0, 6)

  return (
    <section className="mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8">
      <FeaturedProductsShowcase
        bestSelling={bestSelling}
        featured={featured}
        grid={grid}
      />
    </section>
  )
}
