import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'

import ShopBrowser from '@/components/shop/ShopBrowser'
import { api, safeApi } from '@/lib/api'
import type { Category, Paginated, Product } from '@/types/api'

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('shop')
  return { title: t('title'), description: t('description') }
}

const SHOP_PAGE_SIZE = 12

interface ShopPageProps {
  searchParams: Promise<{
    search?: string
    category?: string
    categories?: string
  }>
}

const flattenCategories = (list: Category[]): Category[] =>
  list.flatMap((category) => [
    category,
    ...(category.children ? flattenCategories(category.children) : []),
  ])

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const t = await getTranslations('shop')
  const params = await searchParams
  const search = typeof params.search === 'string' ? params.search.trim() : ''
  const categoryParam =
    typeof params.category === 'string' ? params.category.trim() : ''
  const categoriesParam =
    typeof params.categories === 'string' ? params.categories.trim() : ''

  const categories =
    (await safeApi(() => api.get<Category[]>('/api/v1/category?tree=true'))) ??
    []

  const flatCategories = flattenCategories(categories)
  const requestedCategoryKeys = [
    ...(categoryParam ? [categoryParam] : []),
    ...(categoriesParam
      ? categoriesParam
          .split(',')
          .map((value) => value.trim())
          .filter(Boolean)
      : []),
  ]
  const matchedCategories = requestedCategoryKeys.flatMap((key) => {
    const match = flatCategories.find(
      (category) =>
        category.slug.toLowerCase() === key.toLowerCase() ||
        category.id === key,
    )
    return match ? [match] : []
  })

  const initialCategoryIds = [
    ...new Set(
      matchedCategories.flatMap((category) => [
        category.id,
        ...flattenCategories(category.children ?? []).map(
          (child) => child.id,
        ),
      ]),
    ),
  ]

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
          {t('title')}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {t('description')}
        </p>
      </div>

      {total === 0 &&
      allProducts.length === 0 &&
      !search &&
      requestedCategoryKeys.length === 0 ? (
        <p className="rounded-md border border-dashed p-8 text-center text-muted-foreground">
          No products available yet.
        </p>
      ) : (
        <ShopBrowser
          key={`${search || 'all'}-${requestedCategoryKeys.join(',') || 'all'}`}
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
