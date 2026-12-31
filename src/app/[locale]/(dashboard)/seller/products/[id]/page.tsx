'use client'

import { Link } from '@/i18n/navigation'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import PageHeader from '@/components/dashboard/PageHeader'
import ProductForm from '@/components/dashboard/ProductForm'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ApiError, api } from '@/lib/api'
import type { Category, Product } from '@/types/api'

export default function EditProductPage() {
  const params = useParams<{ id: string }>()
  const productId = params.id

  const [product, setProduct] = useState<Product | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!productId) return

    let active = true
    setLoading(true)

    Promise.all([
      api.get<Product>(`/api/v1/product/my/${productId}`),
      api.get<Category[]>('/api/v1/category'),
    ])
      .then(([productData, categoryData]) => {
        if (!active) return
        setProduct(productData)
        setCategories(categoryData)
      })
      .catch((error) => {
        if (active) {
          toast.error(
            error instanceof ApiError
              ? error.message
              : 'Could not load this product.',
          )
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [productId])

  return (
    <div>
      <PageHeader
        title="Edit product"
        description="Update product details and stock. Changes go live immediately."
        actions={
          <Button asChild variant="outline">
            <Link href="/seller/products">Back to products</Link>
          </Button>
        }
      />

      {loading ? (
        <div className="h-96 animate-pulse rounded-xl bg-muted" />
      ) : !product ? (
        <Card className="p-6 text-sm text-muted-foreground">
          Product not found.
        </Card>
      ) : (
        <ProductForm product={product} categories={categories} />
      )}
    </div>
  )
}
