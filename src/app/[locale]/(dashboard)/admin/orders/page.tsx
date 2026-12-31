'use client'

import { Link } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import { type FormEvent, useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import EmptyState from '@/components/dashboard/EmptyState'
import PageHeader from '@/components/dashboard/PageHeader'
import StatusBadge from '@/components/orders/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { ApiError, api, formatPrice } from '@/lib/api'
import type { Order, Paginated } from '@/types/api'

const statusOptions = [
  { value: '', labelKey: 'common.all' },
  { value: 'PLACED', labelKey: 'statusLabels.PLACED' },
  { value: 'CONFIRMED', labelKey: 'statusLabels.CONFIRMED' },
  { value: 'PACKING', labelKey: 'statusLabels.PACKING' },
  { value: 'OUT_FOR_DELIVERY', labelKey: 'statusLabels.OUT_FOR_DELIVERY' },
  { value: 'DELIVERED', labelKey: 'statusLabels.DELIVERED' },
  { value: 'CANCELLED', labelKey: 'statusLabels.CANCELLED' },
]

export default function AdminOrdersPage() {
  const t = useTranslations('adminOps')
  const [status, setStatus] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [data, setData] = useState<Paginated<Order> | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    setLoading(true)

    const query = new URLSearchParams({
      page: String(page),
      limit: '10',
    })

    if (status) query.set('status', status)
    if (search) query.set('search', search)

    api
      .get<Paginated<Order>>(`/api/v1/order/admin?${query.toString()}`)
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
  }, [page, status, search])

  const applySearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSearch(searchInput.trim())
    setPage(1)
  }

  return (
    <div>
      <PageHeader
        title={t('orders.title')}
        description={t('orders.description')}
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {statusOptions.map((option) => (
          <Button
            key={option.value}
            size="sm"
            variant={status === option.value ? 'default' : 'outline'}
            onClick={() => {
              setStatus(option.value)
              setPage(1)
            }}
          >
            {t(option.labelKey)}
          </Button>
        ))}
      </div>

      <form className="mb-4 flex max-w-sm gap-2" onSubmit={applySearch}>
        <Input
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          placeholder={t('orders.searchPlaceholder')}
          aria-label={t('orders.searchPlaceholder')}
        />
        <Button type="submit" variant="outline">
          {t('common.search')}
        </Button>
      </form>

      {loading ? (
        <div className="h-72 animate-pulse rounded-xl bg-muted" />
      ) : !data?.items.length ? (
        <EmptyState
          title={t('orders.emptyTitle')}
          description={t('orders.emptyDescription')}
        />
      ) : (
        <>
          <Card className="overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-sm">
                <thead className="border-b bg-muted/50 text-left">
                  <tr>
                    <th className="px-4 py-3 font-medium">
                      {t('orders.columns.order')}
                    </th>
                    <th className="px-4 py-3 font-medium">
                      {t('orders.columns.customer')}
                    </th>
                    <th className="px-4 py-3 font-medium">
                      {t('orders.columns.sellers')}
                    </th>
                    <th className="px-4 py-3 font-medium">
                      {t('orders.columns.items')}
                    </th>
                    <th className="px-4 py-3 font-medium">
                      {t('orders.columns.total')}
                    </th>
                    <th className="px-4 py-3 font-medium">
                      {t('orders.columns.status')}
                    </th>
                    <th className="px-4 py-3 text-right font-medium">
                      {t('orders.columns.actions')}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((order) => {
                    const itemCount = order.sellerOrders.reduce(
                      (total, sellerOrder) =>
                        total +
                        sellerOrder.items.reduce(
                          (sum, item) => sum + item.quantity,
                          0,
                        ),
                      0,
                    )

                    return (
                      <tr
                        key={order.id}
                        className="border-b last:border-0"
                      >
                        <td className="px-4 py-3">
                          <p className="font-medium">
                            {order.orderNumber}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(order.placedAt).toLocaleString()}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <p>{order.customer?.name ?? '—'}</p>
                          <p className="text-xs text-muted-foreground">
                            {order.customer?.email}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          {order.sellerOrders
                            .map((sellerOrder) => sellerOrder.seller.name)
                            .join(', ')}
                        </td>
                        <td className="px-4 py-3">{itemCount}</td>
                        <td className="px-4 py-3">
                          {formatPrice(order.total)}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={order.status} />
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button asChild size="sm" variant="outline">
                            <Link href={`/admin/orders/${order.id}`}>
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
