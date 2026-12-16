'use client'

import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import PageHeader from '@/components/dashboard/PageHeader'
import ProductForm from '@/components/dashboard/ProductForm'
import { Card } from '@/components/ui/card'
import { ApiError, api } from '@/lib/api'
import type { Category } from '@/types/api'

export default function NewProductPage() {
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
              : 'Could not load categories.',
          )
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  return (
    <div>
      <PageHeader
        title="Add product"
        description="Products are reviewed by an admin before they go live."
      />

      {loading ? (
        <div className="h-96 animate-pulse rounded-xl bg-muted" />
      ) : categories.length === 0 ? (
        <Card className="p-6 text-sm text-muted-foreground">
          No categories exist yet. Ask an admin to create a category first.
        </Card>
      ) : (
        <ProductForm categories={categories} />
      )}
    </div>
  )
}
