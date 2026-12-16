import type { Metadata } from 'next'

import AllFoods from '@/components/foods/AllFoods'
import { api, safeApi } from '@/lib/api'
import type { Paginated, Product } from '@/types/api'

export const metadata: Metadata = {
  title: 'Shop',
  description: 'Browse all fresh groceries available on Sobji Bazar.',
}

export default async function ShopPage() {
  const products = await safeApi(() =>
    api.get<Paginated<Product>>('/api/v1/product?limit=24&sort=newest'),
  )

  const items = products?.items ?? []

  return (
    <section className="mx-auto w-full max-w-360 px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="mb-8 text-2xl font-semibold">Shop</h1>

      {items.length === 0 ? (
        <p className="rounded-md border border-dashed p-8 text-center text-muted-foreground">
          No products available yet.
        </p>
      ) : (
        <AllFoods products={items} />
      )}

      {products && products.meta.total > items.length ? (
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Showing {items.length} of {products.meta.total} products.
        </p>
      ) : null}
    </section>
  )
}
