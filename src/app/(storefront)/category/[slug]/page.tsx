import type { Metadata } from 'next'
import Link from 'next/link'

import AllFoods from '@/components/foods/AllFoods'
import { api, safeApi } from '@/lib/api'
import type { Category, Paginated, Product } from '@/types/api'

interface CategoryPageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params
  const category = await safeApi(() =>
    api.get<Category>(
      `/api/v1/category/${encodeURIComponent(slug.toLowerCase())}`,
    ),
  )

  return {
    title: category?.name ?? 'Category',
    description:
      category?.description ??
      `Browse fresh ${category?.name ?? slug} at Sobji Bazar.`,
  }
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params
  const category = await safeApi(() =>
    api.get<Category>(
      `/api/v1/category/${encodeURIComponent(slug.toLowerCase())}`,
    ),
  )

  if (!category) {
    return (
      <section className="mx-auto w-full max-w-360 px-4 py-16 sm:px-6 lg:px-8">
        <p className="rounded-md border border-dashed p-8 text-center text-muted-foreground">
          Category not found or the API is unavailable right now.
        </p>
        <div className="mt-4 text-center">
          <Link href="/" className="text-sm text-primary hover:underline">
            Back to home
          </Link>
        </div>
      </section>
    )
  }

  const products = await safeApi(() =>
    api.get<Paginated<Product>>(
      `/api/v1/product?categoryId=${category.id}&limit=24&sort=newest`,
    ),
  )

  const items = products?.items ?? []

  return (
    <section className="mx-auto w-full max-w-360 px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-semibold capitalize">{category.name}</h1>
      {category.description ? (
        <p className="mt-2 max-w-2xl text-muted-foreground">
          {category.description}
        </p>
      ) : null}

      {category.children && category.children.length > 0 ? (
        <div className="mt-6 flex flex-wrap gap-2">
          {category.children.map((child) => (
            <Link
              key={child.id}
              href={`/category/${child.slug}`}
              className="rounded-full border px-4 py-1.5 text-sm transition-colors hover:border-primary hover:text-primary"
            >
              {child.name}
            </Link>
          ))}
        </div>
      ) : null}

      <div className="mt-8">
        {items.length === 0 ? (
          <p className="rounded-md border border-dashed p-8 text-center text-muted-foreground">
            No products found in this category yet.
          </p>
        ) : (
          <AllFoods products={items} />
        )}
      </div>

      {products && products.meta.total > items.length ? (
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Showing {items.length} of {products.meta.total} products.
        </p>
      ) : null}
    </section>
  )
}
