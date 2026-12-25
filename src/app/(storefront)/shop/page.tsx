import type { Metadata } from 'next'

import ShopBrowser from '@/components/shop/ShopBrowser'
import { api, safeApi } from '@/lib/api'
import type { Category, Paginated, Product } from '@/types/api'

export const metadata: Metadata = {
  title: 'Shop',
  description: 'Browse all fresh groceries available on Sobji Bazar.',
}

const SHOP_PAGE_SIZE = 12

interface ShopPageProps {
  searchParams: Promise<{ search?: string; category?: string }>
}

const flattenCategories = (list: Category[]): Category[] =>
  list.flatMap((category) => [
    category,
    ...(category.children ? flattenCategories(category.children) : []),
  ])

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const params = await searchParams
  const search = typeof params.search === 'string' ? params.search.trim() : ''
  const categoryParam =
    typeof params.category === 'string' ? params.category.trim() : ''

  const categories =
    (await safeApi(() => api.get<Category[]>('/api/v1/category?tree=true'))) ??
    []

  const matchedCategory = categoryParam
    ? flattenCategories(categories).find(
        (category) =>
          category.slug.toLowerCase() === categoryParam.toLowerCase() ||
          category.id === categoryParam,
      )
    : undefined

  const initialCategoryIds = matchedCategory
    ? [
        matchedCategory.id,
        ...flattenCategories(matchedCategory.children ?? []).map(
          (category) => category.id,
        ),
      ]
    : []

  const productQuery = new URLSearchParams({
    limit: '100',
    sort: 'newest',
  })

  if (search) productQuery.set('search', search)
  if (initialCategoryIds.length > 0) {
    productQuery.set('categoryIds', initialCategoryIds.join(','))
  }

  const products = await safeApi(() =>
    api.get<Paginated<Product>>(
      `/api/v1/product?${productQuery.toString()}`,
    ),
  )

  const allProducts = products?.items ?? []
  const prices = allProducts.flatMap((product) =>
    [product.minPrice, product.maxPrice].filter(
      (value): value is number => value != null,
    ),
  )
  const maxPrice = prices.length > 0 ? Math.max(...prices) : 100
  const priceBounds = {
    min: 0,
    max: Math.max(10, Math.ceil(maxPrice / 10) * 10),
  }

  const initialProducts = allProducts.slice(0, SHOP_PAGE_SIZE)
  const total = products?.meta.total ?? allProducts.length

  return (
    <section className="mx-auto w-full max-w-360 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Shop
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Browse every product from all sellers and filter by category, price
          and availability.
        </p>
      </div>

      {total === 0 && allProducts.length === 0 && !search && !categoryParam ? (
        <p className="rounded-md border border-dashed p-8 text-center text-muted-foreground">
          No products available yet.
        </p>
      ) : (
        <ShopBrowser
          key={`${search || 'all'}-${categoryParam || 'all'}`}
          categories={categories}
          initialSearch={search}
          initialCategoryIds={initialCategoryIds}
          initialProducts={initialProducts}
          initialTotal={total}
          initialTotalPages={Math.max(
            1,
            products?.meta.totalPages ?? Math.ceil(total / SHOP_PAGE_SIZE),
          )}
          priceBounds={priceBounds}
          limit={SHOP_PAGE_SIZE}
        />
      )}
    </section>
  )
}
