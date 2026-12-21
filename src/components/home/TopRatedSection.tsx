import { api, safeApi } from '@/lib/api'
import type { Paginated, Product } from '@/types/api'
import TopRatedProducts from './TopRatedProducts'

const byRating = (first: Product, second: Product) =>
  (second.averageRating ?? 0) - (first.averageRating ?? 0) ||
  (second.reviewCount ?? 0) - (first.reviewCount ?? 0)

const bySales = (first: Product, second: Product) =>
  (second.reviewCount ?? 0) - (first.reviewCount ?? 0) ||
  (second.averageRating ?? 0) - (first.averageRating ?? 0)

export default async function TopRatedSection() {
  const products = await safeApi(() =>
    api.get<Paginated<Product>>('/api/v1/product?limit=12&sort=newest'),
  )

  const items = products?.items ?? []

  if (items.length === 0) {
    return null
  }

  const rated = [...items].sort(byRating)
  const featured = rated[0]
  const grid = rated.slice(1, 7)
  const bestSelling = [...items].sort(bySales).slice(0, 5)

  return (
    <section className="mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8">
      <TopRatedProducts
        featured={featured}
        grid={grid}
        bestSelling={bestSelling}
      />
    </section>
  )
}
