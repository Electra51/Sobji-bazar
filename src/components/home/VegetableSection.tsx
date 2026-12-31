import { Link } from '@/i18n/navigation'

import { api, safeApi } from '@/lib/api'
import { categoryShopHref } from '@/lib/links'
import type { Category, Paginated, Product } from '@/types/api'
import VegetableCard from './VegetableCard'

export default async function VegetableSection() {
  const categories = await safeApi(() =>
    api.get<Category[]>('/api/v1/category'),
  )

  const category =
    categories?.find((item) => item.slug === 'vegetables') ?? categories?.[0]

  if (!category) {
    return null
  }

  const products = await safeApi(() =>
    api.get<Paginated<Product>>(
      `/api/v1/product?categoryId=${category.id}&limit=5&sort=newest`,
    ),
  )

  const items = products?.items ?? []

  if (items.length === 0) {
    return null
  }

  return (
    <section className="mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">{category.name}</h2>
        <Link
          href={categoryShopHref(category.slug)}
          className="text-sm text-muted-foreground hover:text-primary"
        >
          See more
        </Link>
      </div>

      <div className="my-6 grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-[18px]">
        {items.map((product) => (
          <VegetableCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  )
}
