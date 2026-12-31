'use client'

import { Link } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { Package } from 'lucide-react'
import toast from 'react-hot-toast'

import EmptyState from '@/components/dashboard/EmptyState'
import PageHeader from '@/components/dashboard/PageHeader'
import StatusBadge from '@/components/orders/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ApiError, api, formatPrice } from '@/lib/api'
import type { Paginated, SellerOrderView } from '@/types/api'

export default function SellerOrdersPage() {
  const t = useTranslations('sellerPages')
  const [page, setPage] = useState(1)
  const [data, setData] = useState<Paginated<SellerOrderView> | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    setLoading(true)

    const query = new URLSearchParams({
      page: String(page),
      limit: '10',
    })

    api
      .get<Paginated<SellerOrderView>>(
        `/api/v1/order/seller?${query.toString()}`,
      )
      .then((result) => {
        if (active) setData(result)
      })
      .catch((error) => {
        if (active) {
          toast.error(
            error instanceof ApiError
              ? error.message
              : t('orders.loadError'),
          )
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [page, t])

  return (
    <div>
      <PageHeader
        title={t('orders.title')}
        description={t('orders.description')}
      />

      {loading ? (
        <div className="h-72 animate-pulse rounded-xl bg-muted" />
      ) : !data?.items.length ? (
        <EmptyState
          title={t('orders.noOrdersFound')}
          description={t('orders.noOrdersDesc')}
        />
      ) : (
        <>
          <Card className="overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[880px] text-sm">
                <thead className="border-b bg-muted/50 text-left">
                  <tr>
                    <th className="px-4 py-3 font-medium">
                      {t('orders.order')}
                    </th>
                    <th className="px-4 py-3 font-medium">
                      {t('orders.customer')}
                    </th>
                    <th className="px-4 py-3 font-medium">
                      {t('orders.products')}
                    </th>
                    <th className="px-4 py-3 font-medium">
                      {t('orders.amount')}
                    </th>
                    <th className="px-4 py-3 font-medium">
                      {t('orders.deliveryStatus')}
                    </th>
                    <th className="px-4 py-3 text-right font-medium">
                      {t('orders.details')}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((order) => {
                    const itemCount = order.items.reduce(
                      (sum, item) => sum + item.quantity,
                      0,
                    )

                    return (
                      <tr key={order.id} className="border-b last:border-0">
                        <td className="px-4 py-3">
                          <p className="font-medium">
                            {order.order.orderNumber}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(
                              order.order.placedAt,
                            ).toLocaleDateString()}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          {order.order.customer.name}
                        </td>
                        <td className="px-4 py-3">
                          <p className="mb-2 text-[11px] font-medium text-muted-foreground">
                            {t('orders.itemCount', { count: itemCount })}
                          </p>
                          <div className="space-y-2.5">
                            {order.items.slice(0, 3).map((item) => (
                              <div
                                key={item.id}
                                className="flex items-center gap-2.5"
                              >
                                <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted/40">
                                  {item.productImage ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                      src={item.productImage}
                                      alt={item.productName}
                                      className="h-full w-full object-contain"
                                    />
                                  ) : (
                                    <Package className="size-4 text-muted-foreground" />
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <p className="max-w-44 truncate text-xs font-medium text-foreground">
                                    {item.productName}
                                  </p>
                                  <p className="text-[11px] text-muted-foreground">
                                    {item.variantLabel ?? item.unit} ×{' '}
                                    {item.quantity} ·{' '}
                                    <span className="font-semibold text-foreground">
                                      {formatPrice(item.totalPrice)}
                                    </span>
                                  </p>
                                </div>
                              </div>
                            ))}
                            {order.items.length > 3 ? (
                              <p className="text-[11px] font-medium text-muted-foreground">
                                {t('orders.moreProducts', {
                                  count: order.items.length - 3,
                                })}
                              </p>
                            ) : null}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-semibold">
                            {formatPrice(order.subtotal)}
                          </p>
                          <p className="mt-0.5 text-[11px] text-muted-foreground">
                            {t('orders.yourEarning', {
                              amount: formatPrice(order.sellerEarning ?? 0),
                            })}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={order.status} />
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button asChild size="sm" variant="outline">
                            <Link href={`/seller/orders/${order.id}`}>
                              {t('common.view')}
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
