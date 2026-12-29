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
import type { Order, Paginated } from '@/types/api'

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    setLoading(true)

    api
      .get<Paginated<Order>>('/api/v1/order?limit=50')
      .then((data) => {
        if (active) {
          setOrders(data.items)
        }
      })
      .catch((error) => {
        if (active) {
          toast.error(
            error instanceof ApiError
              ? error.message
              : 'Could not load your orders.',
          )
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [])

  return (
    <div>
      <PageHeader
        title="My orders"
        description="Track every order you have placed with Pachmisheli."
        actions={
          <Button asChild variant="outline">
            <Link href="/shop">Continue shopping</Link>
          </Button>
        }
      />

      {loading ? (
        <div className="space-y-3">
          <div className="h-28 animate-pulse rounded-xl bg-muted" />
          <div className="h-28 animate-pulse rounded-xl bg-muted" />
          <div className="h-28 animate-pulse rounded-xl bg-muted" />
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          title="No orders yet"
          description="You have not placed any orders yet. Browse fresh groceries from local sellers to get started."
          action={
            <Button asChild>
              <Link href="/shop">Start shopping</Link>
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const allItems = order.sellerOrders.flatMap(
              (sellerOrder) => sellerOrder.items,
            )
            const itemCount = allItems.reduce(
              (sum, item) => sum + item.quantity,
              0,
            )
            const previewItems = allItems.slice(0, 3)
            const remainingCount = allItems.length - previewItems.length

            return (
              <Link
                key={order.id}
                href={`/account/orders/${order.id}`}
                className="block"
              >
                <Card className="p-5 transition-all hover:-translate-y-0.5 hover:shadow-md">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold">{order.orderNumber}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(order.placedAt).toLocaleString()}
                      </p>
                    </div>
                    <StatusBadge status={order.status} />
                  </div>

                  <div className="mt-4 space-y-3 border-t pt-4">
                    {previewItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3"
                      >
                        <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted/40">
                          {item.productImage ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.productImage}
                              alt={item.productName}
                              className="h-full w-full object-contain"
                            />
                          ) : (
                            <Package className="size-5 text-muted-foreground" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">
                            {item.productName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {item.variantLabel ?? item.unit} × {item.quantity}
                          </p>
                        </div>
                        <p className="shrink-0 text-sm font-semibold">
                          {formatPrice(item.totalPrice)}
                        </p>
                      </div>
                    ))}

                    {remainingCount > 0 ? (
                      <p className="text-xs font-medium text-muted-foreground">
                        +{remainingCount} more product
                        {remainingCount === 1 ? '' : 's'}
                      </p>
                    ) : null}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-sm">
                    <p className="text-muted-foreground">
                      {order.sellerOrders
                        .map((sellerOrder) => sellerOrder.seller.name)
                        .join(', ')}{' '}
                      · {itemCount} item{itemCount === 1 ? '' : 's'}
                    </p>
                    <p className="font-semibold">{formatPrice(order.total)}</p>
                  </div>
                </Card>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
