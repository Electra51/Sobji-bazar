import FoodCard from '@/components/foods/FoodCard'
import { api, safeApi } from '@/lib/api'
import type { Paginated, Product } from '@/types/api'

export default async function ThirdSection() {
  const products = await safeApi(() =>
    api.get<Paginated<Product>>('/api/v1/product?limit=8&sort=newest'),
  )

  const items = products?.items ?? []

  if (items.length === 0) {
    return null
  }

  return (
    <section className="mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Trendy Products</h2>
      </div>

      <div className="my-6 grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] justify-items-center gap-5 md:grid-cols-[repeat(auto-fit,minmax(320px,1fr))]">
        {items.map((product) => (
          <FoodCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  )
}
