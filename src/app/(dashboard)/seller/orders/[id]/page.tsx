'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Package } from 'lucide-react'
import toast from 'react-hot-toast'

import PageHeader from '@/components/dashboard/PageHeader'
import StatusBadge, { formatStatus } from '@/components/orders/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ApiError, api, formatPrice } from '@/lib/api'
import type { SellerOrderView } from '@/types/api'

// Sellers prepare the parcel up to READY. The admin delivery team handles
// OUT_FOR_DELIVERY and DELIVERED from then on.
const transitions: Record<string, string[]> = {
  PLACED: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PACKING', 'CANCELLED'],
  PACKING: ['READY', 'CANCELLED'],
  READY: [],
  OUT_FOR_DELIVERY: [],
  DELIVERED: [],
  CANCELLED: [],
}

export default function SellerOrderDetailPage() {
  const params = useParams<{ id: string }>()
  const sellerOrderId = params.id

  const [order, setOrder] = useState<SellerOrderView | null>(null)
  const [loading, setLoading] = useState(true)
  const [pendingStatus, setPendingStatus] = useState<string | null>(null)

  useEffect(() => {
    if (!sellerOrderId) return

    let active = true
    setLoading(true)

    api
      .get<SellerOrderView>(`/api/v1/order/seller/${sellerOrderId}`)
      .then((data) => {
        if (active) setOrder(data)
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
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [sellerOrderId])

  const updateStatus = async (nextStatus: string) => {
    if (!order) return
    if (
      nextStatus === 'CANCELLED' &&
      !window.confirm('Cancel this seller order?')
    ) {
      return
    }

    setPendingStatus(nextStatus)

    try {
      const updated = await api.patch<SellerOrderView>(
        `/api/v1/order/seller/${order.id}/status`,
        { status: nextStatus },
      )
      setOrder(updated)
      toast.success(`Order marked ${formatStatus(nextStatus).toLowerCase()}`)
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : 'Could not update the order status.',
      )
    } finally {
      setPendingStatus(null)
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-20 animate-pulse rounded-xl bg-muted" />
        <div className="h-64 animate-pulse rounded-xl bg-muted" />
      </div>
    )
  }

  if (!order) {
    return (
      <Card className="p-6 text-sm text-muted-foreground">
        Seller order not found.
      </Card>
    )
  }

  const nextStatuses = transitions[order.status] ?? []
  const shippingAddress = [
    order.order.shippingAddressLine1,
    order.order.shippingAddressLine2,
    order.order.shippingCity,
    order.order.shippingState,
    order.order.shippingPostalCode,
  ]
    .filter(Boolean)
    .join(', ')

  return (
    <div>
      <PageHeader
        title={`Order ${order.order.orderNumber}`}
        description={`Placed ${new Date(order.order.placedAt).toLocaleString()}`}
        actions={
          <Button asChild variant="outline">
            <Link href="/seller/orders">Back to orders</Link>
          </Button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">
        <div className="space-y-4">
          <Card className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-semibold">Items</h2>
              <StatusBadge status={order.status} />
            </div>

            <div className="mt-4 space-y-3">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 rounded-lg border p-3 text-sm"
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
                    <p className="truncate font-medium">{item.productName}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.variantLabel ?? item.unit} × {item.quantity}
                    </p>
                  </div>
                  <p className="shrink-0 font-semibold">
                    {formatPrice(item.totalPrice)}
                  </p>
                </div>
              ))}
            </div>

            <dl className="mt-4 space-y-2 border-t pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd>{formatPrice(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">
                  Commission ({order.commissionRate}%)
                </dt>
                <dd>-{formatPrice(order.commissionAmount)}</dd>
              </div>
              <div className="flex justify-between font-semibold">
                <dt>Your earning</dt>
                <dd>{formatPrice(order.sellerEarning)}</dd>
              </div>
            </dl>

            <div className="mt-4 flex flex-wrap items-center gap-2 border-t pt-4 text-xs">
              <span className="text-muted-foreground">Payment:</span>
              <StatusBadge status={order.paymentStatus ?? 'PENDING'} />
              <span className="ml-2 text-muted-foreground">
                Payout status:
              </span>
              <StatusBadge status={order.settlementStatus ?? 'PENDING'} />
              {order.payout ? (
                <span className="text-muted-foreground">
                  · Paid {new Date(order.payout.paidAt).toLocaleDateString()}
                  {order.payout.reference
                    ? ` · Ref ${order.payout.reference}`
                    : ''}
                </span>
              ) : null}
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="font-semibold">Order status</h2>
            {order.status === 'READY' ? (
              <p className="mt-2 text-sm text-muted-foreground">
                This parcel is ready for handover. The admin delivery team will
                pick it up, mark it out for delivery and complete delivery.
              </p>
            ) : null}
            {nextStatuses.length === 0 && order.status !== 'READY' ? (
              <p className="mt-2 text-sm text-muted-foreground">
                This order is {formatStatus(order.status).toLowerCase()} and
                cannot be updated further.
              </p>
            ) : null}
            {nextStatuses.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {nextStatuses.map((status) => (
                  <Button
                    key={status}
                    variant={status === 'CANCELLED' ? 'outline' : 'default'}
                    disabled={pendingStatus !== null}
                    onClick={() => void updateStatus(status)}
                  >
                    {pendingStatus === status
                      ? 'Updating…'
                      : status === 'CANCELLED'
                        ? 'Cancel order'
                        : `Mark ${formatStatus(status).toLowerCase()}`}
                  </Button>
                ))}
              </div>
            ) : null}
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="p-5 text-sm">
            <h2 className="font-semibold">Customer</h2>
            <p className="mt-2 font-medium">
              {order.order.customer.name}
            </p>
            <p className="text-muted-foreground">
              {order.order.customer.email}
            </p>
            <p className="text-muted-foreground">
              {order.order.shippingPhone}
            </p>
          </Card>

          <Card className="p-5 text-sm">
            <h2 className="font-semibold">Delivery address</h2>
            <p className="mt-2 text-muted-foreground">
              {order.order.shippingFullName}
            </p>
            <p className="text-muted-foreground">
              {shippingAddress}, {order.order.shippingCountry}
            </p>
          </Card>

          <Card className="p-5 text-sm">
            <h2 className="font-semibold">Payment</h2>
            <p className="mt-2 text-muted-foreground">
              {order.order.paymentMethod === 'COD'
                ? 'Cash on delivery'
                : order.order.paymentMethod}{' '}
              · {order.order.paymentStatus}
            </p>
          </Card>
        </div>
      </div>
    </div>
  )
}
