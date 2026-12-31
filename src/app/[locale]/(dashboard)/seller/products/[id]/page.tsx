'use client'

import { Link } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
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
  const t = useTranslations('sellerPages')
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
              : t('productEdit.loadError'),
          )
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [productId, t])

  return (
    <div>
      <PageHeader
        title={t('productEdit.title')}
        description={t('productEdit.description')}
        actions={
          <Button asChild variant="outline">
            <Link href="/seller/products">
              {t('productEdit.backToProducts')}
            </Link>
          </Button>
        }
      />

      {loading ? (
        <div className="h-96 animate-pulse rounded-xl bg-muted" />
      ) : !product ? (
        <Card className="p-6 text-sm text-muted-foreground">
          {t('productEdit.notFound')}
        </Card>
      ) : (
        <ProductForm product={product} categories={categories} />
      )}
    </div>
  )
}
