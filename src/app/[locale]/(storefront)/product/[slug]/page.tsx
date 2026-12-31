import type { Metadata } from 'next'
import { Link } from '@/i18n/navigation'

import FoodDetails from '@/components/foods/FoodDetails'
import ProductViewTracker from '@/components/products/ProductViewTracker'
import { api, safeApi } from '@/lib/api'
import type { Product, ProductReviewsResult } from '@/types/api'

interface ProductPageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params
  const product = await safeApi(() =>
    api.get<Product>(
      `/api/v1/product/${encodeURIComponent(slug.toLowerCase())}`,
    ),
  )

  return {
    title: product?.name ?? 'Product',
    description: product?.description?.slice(0, 150),
  }
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params
  const product = await safeApi(() =>
    api.get<Product>(
      `/api/v1/product/${encodeURIComponent(slug.toLowerCase())}`,
    ),
  )

  if (!product) {
    return (
      <section className="mx-auto w-full max-w-360 px-4 py-16 sm:px-6 lg:px-8">
        <p className="rounded-md border border-dashed p-8 text-center text-muted-foreground">
          Product details are unavailable right now. Make sure the API is
          running at {process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000'}.
        </p>
        <div className="mt-4 text-center">
          <Link href="/" className="text-sm text-primary hover:underline">
            Back to home
          </Link>
        </div>
      </section>
    )
  }

  const initialReviews = await safeApi(() =>
    api.get<ProductReviewsResult>(
      `/api/v1/review/product/${product.id}?limit=5`,
    ),
  )

  return (
    <section className="mx-auto w-full max-w-360 px-4 py-12 sm:px-6 lg:px-8">
      <ProductViewTracker productId={product.id} />
      <FoodDetails product={product} initialReviews={initialReviews} />
    </section>
  )
}
