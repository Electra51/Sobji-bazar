'use client'

import { useCallback, useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { Eye, EyeOff, Star } from 'lucide-react'
import toast from 'react-hot-toast'

import EmptyState from '@/components/dashboard/EmptyState'
import PageHeader from '@/components/dashboard/PageHeader'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ApiError, api, priceRange } from '@/lib/api'
import type { Paginated, Product } from '@/types/api'

const visibilityOptions = [
  { value: '', labelKey: 'allProducts' },
  { value: 'false', labelKey: 'visible' },
  { value: 'true', labelKey: 'hidden' },
] as const

export default function AdminProductsPage() {
  const t = useTranslations('adminContent')
  const [visibility, setVisibility] = useState('')
  const [page, setPage] = useState(1)
  const [data, setData] = useState<Paginated<Product> | null>(null)
  const [loading, setLoading] = useState(true)
  const [pendingId, setPendingId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)

    const query = new URLSearchParams({
      page: String(page),
      limit: '10',
    })

    if (visibility) query.set('hidden', visibility)

    try {
      setData(
        await api.get<Paginated<Product>>(
          `/api/v1/product/admin?${query.toString()}`,
        ),
      )
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : t('products.couldNotLoad'),
      )
    } finally {
      setLoading(false)
    }
  }, [page, visibility, t])

  useEffect(() => {
    void load()
  }, [load])

  const setHidden = async (product: Product, hidden: boolean) => {
    setPendingId(product.id)

    try {
      await api.patch(`/api/v1/product/admin/${product.id}/visibility`, {
        hidden,
      })
      toast.success(
        hidden
          ? t('products.hiddenSuccess')
          : t('products.visibleSuccess'),
      )
      await load()
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : t('products.couldNotUpdateVisibility'),
      )
    } finally {
      setPendingId(null)
    }
  }

  const toggleFeatured = async (product: Product) => {
    setPendingId(product.id)

    try {
      await api.patch(`/api/v1/product/admin/${product.id}/featured`, {
        isFeatured: !product.isFeatured,
      })
      toast.success(
        product.isFeatured
          ? t('products.featuredRemoved')
          : t('products.featuredMarked'),
      )
      await load()
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : t('products.couldNotUpdateFeatured'),
      )
    } finally {
      setPendingId(null)
    }
  }

  return (
    <div>
      <PageHeader
        title={t('products.pageTitle')}
        description={t('products.pageDescription')}
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {visibilityOptions.map((option) => (
          <Button
            key={option.value}
            size="sm"
            variant={visibility === option.value ? 'default' : 'outline'}
            onClick={() => {
              setVisibility(option.value)
              setPage(1)
            }}
          >
            {t(`products.${option.labelKey}`)}
          </Button>
        ))}
      </div>

      {loading ? (
        <div className="h-72 animate-pulse rounded-xl bg-muted" />
      ) : !data?.items.length ? (
        <EmptyState
          title={t('products.noProducts')}
          description={t('products.noProductsDesc')}
        />
      ) : (
        <>
          <div className="space-y-3">
            {data.items.map((product) => (
              <Card
                key={product.id}
                className={
                  product.isHiddenByAdmin
                    ? 'border-red-200 bg-red-50/40 p-5'
                    : 'p-5'
                }
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold">{product.name}</p>
                      {product.isFeatured ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                          <Star className="size-3 fill-amber-500 text-amber-500" />
                          {t('products.featured')}
                        </span>
                      ) : null}
                      {product.isHiddenByAdmin ? (
                        <span className="rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-medium text-red-700">
                          {t('products.hiddenFromStorefront')}
                        </span>
                      ) : (
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                          {t('products.visible')}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {product.seller.name} · {product.category.name}
                    </p>
                  </div>
                </div>

                {product.description ? (
                  <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                    {product.description}
                  </p>
                ) : null}

                <div className="mt-3 flex flex-wrap gap-4 text-sm">
                  <p>
                    <span className="text-muted-foreground">
                      {t('products.brand')}
                    </span>{' '}
                    {product.brand || product.seller.name}
                  </p>
                  <p>
                    <span className="text-muted-foreground">
                      {t('products.price')}
                    </span>{' '}
                    {priceRange(product.minPrice, product.maxPrice)}
                  </p>
                  <p>
                    <span className="text-muted-foreground">
                      {t('products.variants')}
                    </span>{' '}
                    {product.variants.length}
                  </p>
                  <p>
                    <span className="text-muted-foreground">
                      {t('products.submitted')}
                    </span>{' '}
                    {new Date(product.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant={product.isHiddenByAdmin ? 'default' : 'outline'}
                    disabled={pendingId === product.id}
                    onClick={() =>
                      void setHidden(product, !product.isHiddenByAdmin)
                    }
                  >
                    {product.isHiddenByAdmin ? (
                      <>
                        <Eye className="size-4" />
                        {t('products.showOnStorefront')}
                      </>
                    ) : (
                      <>
                        <EyeOff className="size-4" />
                        {t('products.hideProduct')}
                      </>
                    )}
                  </Button>

                  {!product.isHiddenByAdmin ? (
                    <Button
                      size="sm"
                      variant={product.isFeatured ? 'default' : 'outline'}
                      disabled={pendingId === product.id}
                      onClick={() => void toggleFeatured(product)}
                    >
                      <Star
                        className={
                          product.isFeatured
                            ? 'size-4 fill-current'
                            : 'size-4'
                        }
                      />
                      {product.isFeatured
                        ? t('products.removeFromFeatured')
                        : t('products.featureOnHomepage')}
                    </Button>
                  ) : null}
                </div>
              </Card>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between text-sm">
            <p className="text-muted-foreground">
              {t('products.pageOf', {
                page: data.meta.page,
                total: Math.max(1, data.meta.totalPages),
              })}
            </p>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
              >
                {t('products.previous')}
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={page >= data.meta.totalPages}
                onClick={() => setPage((current) => current + 1)}
              >
                {t('products.next')}
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
