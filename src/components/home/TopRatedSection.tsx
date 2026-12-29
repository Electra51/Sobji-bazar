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
  const [featuredProducts, latestProducts, bestSellingProducts] =
    await Promise.all([
      safeApi(() =>
        api.get<Paginated<Product>>(
          '/api/v1/product?featured=true&limit=5&sort=newest',
        ),
      ),
      safeApi(() =>
        api.get<Paginated<Product>>('/api/v1/product?limit=12&sort=newest'),
      ),
      safeApi(() =>
        api.get<Product[]>('/api/v1/product/best-selling?limit=5'),
      ),
    ])

  const latest = latestProducts?.items ?? []
  const curated = featuredProducts?.items ?? []

  let featured: Product | undefined
  let grid: Product[] = []

  if (curated.length > 0) {
    featured = curated[0]
    grid = curated.slice(1, 5)
  } else if (latest.length > 0) {
    // Fallback when admin has not curated any featured products yet.
    const rated = [...latest].sort(byRating)
    featured = rated[0]
    grid = rated.slice(1, 5)
  }

  if (!featured) {
    return null
  }

  const bestSelling =
    bestSellingProducts && bestSellingProducts.length > 0
      ? bestSellingProducts
      : [...latest].sort(bySales).slice(0, 5)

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
