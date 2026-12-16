'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import StatusBadge from '@/components/orders/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ApiError, api, formatPrice } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import type { Order } from '@/types/api'

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>()
  const orderId = params.id
  const { user, loading: authLoading } = useAuth()

  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [showPlaced, setShowPlaced] = useState(false)

  useEffect(() => {
    const query = new URLSearchParams(window.location.search)
    setShowPlaced(query.get('placed') === '1')
  }, [])

  useEffect(() => {
    if (!user || user.role === 'ADMIN' || !orderId) return

    let active = true
    setLoading(true)

    api
      .get<Order>(`/api/v1/order/${orderId}`)
      .then((data) => {
        if (active) {
          setOrder(data)
        }
      })
      .catch((error) => {
        if (active) {
          toast.error(
            error instanceof ApiError
              ? error.message
              : 'Could not load this order.',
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
  }, [user, orderId])

  const cancelOrder = async () => {
    if (!order) return
    if (!window.confirm('Cancel this order?')) return

    setCancelling(true)

    try {
      const updated = await api.patch<Order>(
        `/api/v1/order/${order.id}/cancel`,
      )
      setOrder(updated)
      toast.success('Order cancelled')
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : 'Could not cancel this order.',
      )
    } finally {
      setCancelling(false)
    }
  }

  if (authLoading) {
    return (
      <section className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-8 w-56 animate-pulse rounded bg-muted" />
        <div className="mt-6 h-48 animate-pulse rounded-xl bg-muted" />
      </section>
    )
  }

  if (!user) {
    return (
      <section className="mx-auto w-full max-w-md px-4 py-16 sm:px-6 lg:px-8">
        <Card className="p-6 text-center">
          <h1 className="text-xl font-semibold">Sign in required</h1>
          <Button asChild className="mt-5">
            <Link href={`/login?redirect=/account/orders/${orderId}`}>
              Sign in
            </Link>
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

  if (loading && !order) {
    return (
      <section className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-8 w-56 animate-pulse rounded bg-muted" />
        <div className="mt-6 h-48 animate-pulse rounded-xl bg-muted" />
      </section>
    )
  }

  if (!order) {
    return (
      <section className="mx-auto w-full max-w-md px-4 py-16 sm:px-6 lg:px-8">
        <Card className="p-6 text-center">
          <h1 className="text-xl font-semibold">Order not found</h1>
          <Button asChild className="mt-5">
            <Link href="/account/orders">Back to orders</Link>
          </Button>
        </Card>
      </section>
    )
  }

  const canCancel =
    order.status === 'PLACED' || order.status === 'CONFIRMED'

  const shippingAddress = [
    order.shippingAddressLine1,
    order.shippingAddressLine2,
    order.shippingCity,
    order.shippingState,
    order.shippingPostalCode,
  ]
    .filter(Boolean)
    .join(', ')

  return (
    <section className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      {showPlaced ? (
        <div className="mb-4 rounded-lg border border-primary/30 bg-primary/5 px-4 py-3 text-sm font-medium text-primary">
          Your order has been placed successfully.
        </div>
      ) : null}

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">Order</p>
          <h1 className="text-2xl font-semibold">{order.orderNumber}</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Placed {new Date(order.placedAt).toLocaleString()}
          </p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <Card className="p-4 text-sm">
          <p className="text-xs font-medium uppercase text-muted-foreground">
            Shipping
          </p>
          <p className="mt-2 font-medium">{order.shippingFullName}</p>
          <p className="text-muted-foreground">{order.shippingPhone}</p>
          <p className="mt-1 text-muted-foreground">
            {shippingAddress}, {order.shippingCountry}
          </p>
        </Card>

        <Card className="p-4 text-sm">
          <p className="text-xs font-medium uppercase text-muted-foreground">
            Delivery
          </p>
          <p className="mt-2 font-medium">
            {order.deliverySlot ? order.deliverySlot.label : 'No preference'}
          </p>
          {order.deliveryDate ? (
            <p className="text-muted-foreground">
              {new Date(order.deliveryDate).toLocaleDateString()}
            </p>
          ) : null}
          {order.deliverySlot ? (
            <p className="text-muted-foreground">
              {order.deliverySlot.startTime} – {order.deliverySlot.endTime}
            </p>
          ) : null}
        </Card>

        <Card className="p-4 text-sm">
          <p className="text-xs font-medium uppercase text-muted-foreground">
            Payment
          </p>
          <p className="mt-2 font-medium">
            {order.paymentMethod === 'COD'
              ? 'Cash on delivery'
              : order.paymentMethod}
          </p>
          <p className="text-muted-foreground">{order.paymentStatus}</p>
        </Card>
      </div>

      <div className="mt-6 space-y-4">
        {order.sellerOrders.map((sellerOrder) => (
          <Card key={sellerOrder.id} className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold">{sellerOrder.seller.name}</p>
              <StatusBadge status={sellerOrder.status} />
            </div>

            <div className="mt-4 space-y-3">
              {sellerOrder.items.map((item) => (
                <div
                  key={item.id}
                  className="flex justify-between gap-3 text-sm"
                >
                  <div>
                    <p className="font-medium">{item.productName}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.variantLabel ?? item.unit} × {item.quantity}
                    </p>
                  </div>
                  <p>{formatPrice(item.totalPrice)}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 flex justify-between border-t pt-3 text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{formatPrice(sellerOrder.subtotal)}</span>
            </div>
          </Card>
        ))}
      </div>

      <Card className="mt-4 p-5">
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Subtotal</dt>
            <dd>{formatPrice(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Delivery</dt>
            <dd>
              {order.deliveryFee === 0
                ? 'Free'
                : formatPrice(order.deliveryFee)}
            </dd>
          </div>
          <div className="flex justify-between border-t pt-2 text-base font-semibold">
            <dt>Total</dt>
            <dd>{formatPrice(order.total)}</dd>
          </div>
        </dl>
      </Card>

      {order.note ? (
        <Card className="mt-4 p-5 text-sm">
          <p className="text-xs font-medium uppercase text-muted-foreground">
            Note
          </p>
          <p className="mt-1">{order.note}</p>
        </Card>
      ) : null}

      <div className="mt-6 flex flex-wrap gap-2">
        {canCancel ? (
          <Button
            variant="outline"
            disabled={cancelling}
            onClick={() => void cancelOrder()}
          >
            {cancelling ? 'Cancelling…' : 'Cancel order'}
          </Button>
        ) : null}
        <Button asChild variant="ghost">
          <Link href="/account/orders">Back to orders</Link>
        </Button>
      </div>
    </section>
  )
}
