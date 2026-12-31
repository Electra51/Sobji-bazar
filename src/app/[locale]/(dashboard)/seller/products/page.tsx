'use client'

import { Link } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import EmptyState from '@/components/dashboard/EmptyState'
import PageHeader from '@/components/dashboard/PageHeader'
import StatusBadge from '@/components/orders/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ApiError, api, priceRange } from '@/lib/api'
import type { Paginated, Product } from '@/types/api'

const statusOptions = [
  { value: '', labelKey: 'statusAll' },
  { value: 'PENDING', labelKey: 'statusPending' },
  { value: 'APPROVED', labelKey: 'statusApproved' },
  { value: 'REJECTED', labelKey: 'statusRejected' },
] as const

export default function SellerProductsPage() {
  const t = useTranslations('sellerPages')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [data, setData] = useState<Paginated<Product> | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    setLoading(true)

    const query = new URLSearchParams({
      page: String(page),
      limit: '10',
    })

    if (status) query.set('status', status)

    api
      .get<Paginated<Product>>(`/api/v1/product/my?${query.toString()}`)
      .then((result) => {
        if (active) setData(result)
      })
      .catch((error) => {
        if (active) {
          toast.error(
            error instanceof ApiError
              ? error.message
              : t('products.loadError'),
          )
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [page, status, t])

  return (
    <div>
      <PageHeader
        title={t('products.title')}
        description={t('products.description')}
        actions={
          <Button asChild>
            <Link href="/seller/products/new">
              {t('common.addProduct')}
            </Link>
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {statusOptions.map((option) => (
          <Button
            key={option.value}
            type="button"
            size="sm"
            variant={status === option.value ? 'default' : 'outline'}
            onClick={() => {
              setStatus(option.value)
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
          title={t('products.noProductsFound')}
          description={t('products.createFirst')}
          action={
            <Button asChild>
              <Link href="/seller/products/new">
                {t('common.addProduct')}
              </Link>
            </Button>
          }
        />
      ) : (
        <>
          <Card className="overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-190 text-sm">
                <thead className="border-b bg-muted/50 text-left">
                  <tr>
                    <th className="px-4 py-3 font-medium">
                      {t('products.product')}
                    </th>
                    <th className="px-4 py-3 font-medium">
                      {t('products.category')}
                    </th>
                    <th className="px-4 py-3 font-medium">
                      {t('products.price')}
                    </th>
                    <th className="px-4 py-3 font-medium">
                      {t('products.stock')}
                    </th>
                    <th className="px-4 py-3 font-medium">
                      {t('products.status')}
                    </th>
                    <th className="px-4 py-3 text-right font-medium">
                      {t('products.actions')}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((product) => {
                    const stock = product.variants.reduce(
                      (sum, variant) => sum + variant.stock,
                      0,
                    )
                    const lowStockThreshold = product.lowStockThreshold ?? 5
                    const lowStock = product.variants.some(
                      (variant) =>
                        variant.isActive &&
                        variant.stock > 0 &&
                        variant.stock <= lowStockThreshold,
                    )
                    const prices = product.variants.map(
                      (variant) => variant.price,
                    )
                    const minPrice =
                      product.minPrice ??
                      (prices.length ? Math.min(...prices) : null)
                    const maxPrice =
                      product.maxPrice ??
                      (prices.length ? Math.max(...prices) : null)
                    const image =
                      product.primaryImage ??
                      product.images?.find((item) => item.isPrimary)?.url ??
                      product.images?.[0]?.url ??
                      null

                    return (
                      <tr key={product.id} className="border-b last:border-0">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            {image ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={image}
                                alt={product.name}
                                className="size-12 shrink-0 rounded-md object-cover"
                              />
                            ) : (
                              <div className="flex size-12 shrink-0 items-center justify-center rounded-md bg-muted text-[10px] text-muted-foreground">
                                {t('products.noImage')}
                              </div>
                            )}
                            <div>
                              <p className="font-medium">{product.name}</p>
                              <p className="text-xs text-muted-foreground">
                                {t('products.variants', {
                                  count: product.variants.length,
                                })}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">{product.category.name}</td>
                        <td className="px-4 py-3">
                          {priceRange(minPrice, maxPrice)}
                        </td>
                        <td className="px-4 py-3">
                          <span>{stock}</span>
                          {stock <= 0 ? (
                            <span className="ml-2 rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-medium text-red-700">
                              {t('products.outOfStock')}
                            </span>
                          ) : lowStock ? (
                            <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                              {t('products.lowStock')}
                            </span>
                          ) : null}
                        </td>
                        <td className="px-4 py-3">
                          {product.isHiddenByAdmin ? (
                            <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-700">
                              {t('products.hiddenByAdmin')}
                            </span>
                          ) : (
                            <StatusBadge status={product.status} />
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button asChild size="sm" variant="outline">
                            <Link href={`/seller/products/${product.id}`}>
                              {t('common.edit')}
                            </Link>
                          </Button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="mt-4 flex items-center justify-between text-sm">
            <p className="text-muted-foreground">
              {t('common.pageOf', {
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
                {t('common.previous')}
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={page >= data.meta.totalPages}
                onClick={() => setPage((current) => current + 1)}
              >
                {t('common.next')}
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
