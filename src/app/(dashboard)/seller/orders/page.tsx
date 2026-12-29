'use client'

import Link from 'next/link'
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

const statusOptions = [
  { value: '', label: 'All' },
  { value: 'PLACED', label: 'Placed' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'PACKING', label: 'Packing' },
  { value: 'READY', label: 'Ready' },
  { value: 'OUT_FOR_DELIVERY', label: 'Out for delivery' },
  { value: 'DELIVERED', label: 'Delivered' },
  { value: 'CANCELLED', label: 'Cancelled' },
]

export default function SellerOrdersPage() {
  const [status, setStatus] = useState('')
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

    if (status) query.set('status', status)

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
              : 'Could not load orders.',
          )
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [page, status])

  return (
    <div>
      <PageHeader
        title="Orders"
        description="Accept orders, update their status and track fulfilment."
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
            {option.label}
          </Button>
        ))}
      </div>

      {loading ? (
        <div className="h-72 animate-pulse rounded-xl bg-muted" />
      ) : !data?.items.length ? (
        <EmptyState
          title="No orders found"
          description="New customer orders will appear here."
        />
      ) : (
        <>
          <Card className="overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[880px] text-sm">
                <thead className="border-b bg-muted/50 text-left">
                  <tr>
                    <th className="px-4 py-3 font-medium">Order</th>
                    <th className="px-4 py-3 font-medium">Customer</th>
                    <th className="px-4 py-3 font-medium">Products</th>
                    <th className="px-4 py-3 font-medium">Subtotal</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 text-right font-medium">
                      Actions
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
                      <tr
                        key={order.id}
                        className="border-b last:border-0"
                      >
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
                            {itemCount} item{itemCount === 1 ? '' : 's'}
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
                                +{order.items.length - 3} more product
                                {order.items.length - 3 === 1 ? '' : 's'}
                              </p>
                            ) : null}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          {formatPrice(order.subtotal)}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={order.status} />
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button asChild size="sm" variant="outline">
                            <Link href={`/seller/orders/${order.id}`}>
                              View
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
              Page {data.meta.page} of {Math.max(1, data.meta.totalPages)}
            </p>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
              >
                Previous
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={page >= data.meta.totalPages}
                onClick={() => setPage((current) => current + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
