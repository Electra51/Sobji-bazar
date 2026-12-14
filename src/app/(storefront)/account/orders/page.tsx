'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import StatusBadge from '@/components/orders/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ApiError, api, formatPrice } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import type { Order, Paginated } from '@/types/api'

export default function OrdersPage() {
  const { user, loading: authLoading } = useAuth()

  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!user || user.role === 'ADMIN') return

    let active = true
    setLoading(true)

    api
      .get<Paginated<Order>>('/api/v1/order?limit=20')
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
  }, [user])

  if (authLoading) {
    return (
      <section className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-8 w-40 animate-pulse rounded bg-muted" />
        <div className="mt-6 space-y-3">
          <div className="h-28 animate-pulse rounded-xl bg-muted" />
          <div className="h-28 animate-pulse rounded-xl bg-muted" />
        </div>
      </section>
    )
  }

  if (!user) {
    return (
      <section className="mx-auto w-full max-w-md px-4 py-16 sm:px-6 lg:px-8">
        <Card className="p-6 text-center">
          <h1 className="text-xl font-semibold">Sign in required</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Please sign in to see your order history.
          </p>
          <Button asChild className="mt-5">
            <Link href="/login?redirect=/account/orders">Sign in</Link>
          </Button>
        </Card>
      </section>
    )
  }

  if (user.role === 'ADMIN') {
    return (
      <section className="mx-auto w-full max-w-md px-4 py-16 sm:px-6 lg:px-8">
        <Card className="p-6 text-center text-sm text-muted-foreground">
          Admin accounts do not have customer orders.
        </Card>
      </section>
    )
  }

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-semibold">My orders</h1>

      {loading ? (
        <div className="mt-6 space-y-3">
          <div className="h-28 animate-pulse rounded-xl bg-muted" />
          <div className="h-28 animate-pulse rounded-xl bg-muted" />
        </div>
      ) : orders.length === 0 ? (
        <Card className="mt-6 p-6 text-center">
          <p className="text-sm text-muted-foreground">
            You have not placed any orders yet.
          </p>
          <Button asChild className="mt-4">
            <Link href="/">Start shopping</Link>
          </Button>
        </Card>
      ) : (
        <div className="mt-6 space-y-3">
          {orders.map((order) => {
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
              <Link
                key={order.id}
                href={`/account/orders/${order.id}`}
                className="block"
              >
                <Card className="p-5 transition-shadow hover:shadow-md">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold">{order.orderNumber}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(order.placedAt).toLocaleString()}
                      </p>
                    </div>
                    <StatusBadge status={order.status} />
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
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

      <div className="mt-8">
        <Button asChild variant="ghost">
          <Link href="/account">Back to account</Link>
        </Button>
      </div>
    </section>
  )
}
