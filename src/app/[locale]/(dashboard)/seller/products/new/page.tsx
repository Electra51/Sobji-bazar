'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import PageHeader from '@/components/dashboard/PageHeader'
import ProductForm from '@/components/dashboard/ProductForm'
import { Card } from '@/components/ui/card'
import { ApiError, api } from '@/lib/api'
import type { Category } from '@/types/api'

export default function NewProductPage() {
  const t = useTranslations('sellerPages')
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    api
      .get<Category[]>('/api/v1/category')
      .then((data) => {
        if (active) setCategories(data)
      })
      .catch((error) => {
        if (active) {
          toast.error(
            error instanceof ApiError
              ? error.message
              : t('productNew.loadError'),
          )
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [t])

  return (
    <div>
      <PageHeader
        title={t('productNew.title')}
        description={t('productNew.description')}
      />

      {loading ? (
        <div className="h-96 animate-pulse rounded-xl bg-muted" />
      ) : categories.length === 0 ? (
        <Card className="p-6 text-sm text-muted-foreground">
          {t('productNew.noCategories')}
        </Card>
      ) : (
        <ProductForm categories={categories} />
      )}
    </div>
  )
}
