'use client'

import { Link } from '@/i18n/navigation'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { localize } from '@/lib/content'
import { useLocale, useTranslations } from 'next-intl'
import toast from 'react-hot-toast'

import StatusBadge from '@/components/orders/StatusBadge'
import OrderItemReview from '@/components/reviews/OrderItemReview'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ApiError, api, formatPrice } from '@/lib/api'
import type { Order } from '@/types/api'

export default function OrderDetailPage() {
  const t = useTranslations('account')
  const td = useTranslations('dashboardShared')
  const locale = useLocale()
  const params = useParams<{ id: string }>()
  const orderId = params.id

  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [cancelling, setCancelling] = useState(false)
  const [showPlaced, setShowPlaced] = useState(false)

  useEffect(() => {
    const query = new URLSearchParams(window.location.search)
    setShowPlaced(query.get('placed') === '1')
  }, [])

  useEffect(() => {
    if (!orderId) return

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
              : td('orderDetail.loadError'),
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
  }, [orderId])

  const cancelOrder = async () => {
    if (!order) return
    if (!window.confirm(td('orderDetail.cancelConfirm'))) return

    setCancelling(true)

    try {
      const updated = await api.patch<Order>(
        `/api/v1/order/${order.id}/cancel`,
      )
      setOrder(updated)
      toast.success(td('orderDetail.orderCancelled'))
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : td('orderDetail.cancelError'),
      )
    } finally {
      setCancelling(false)
    }
  }

  if (loading && !order) {
    return (
      <div className="max-w-4xl space-y-4">
        <div className="h-8 w-56 animate-pulse rounded bg-muted" />
        <div className="h-48 animate-pulse rounded-xl bg-muted" />
      </div>
    )
  }

  if (!order) {
    return (
      <div className="max-w-md">
        <Card className="p-8 text-center">
          <h1 className="text-xl font-semibold">{t('orderNotFound')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t('orderNotFoundDesc')}
          </p>
          <Button asChild className="mt-5">
            <Link href="/account/orders">{t('backToOrders')}</Link>
          </Button>
        </Card>
      </div>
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
    <div className="max-w-4xl">
      {showPlaced ? (
        <div className="mb-4 rounded-lg border border-primary/30 bg-primary/5 px-4 py-3 text-sm font-medium text-primary">
          {t('orderPlaced')}
        </div>
      ) : null}

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">{t('order')}</p>
          <h1 className="text-2xl font-semibold">{order.orderNumber}</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            {t('placed', { date: new Date(order.placedAt).toLocaleString() })}
          </p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <Card className="p-4 text-sm">
          <p className="text-xs font-medium uppercase text-muted-foreground">
            {t('shipping')}
          </p>
          <p className="mt-2 font-medium">{order.shippingFullName}</p>
          <p className="text-muted-foreground">{order.shippingPhone}</p>
          <p className="mt-1 text-muted-foreground">
            {shippingAddress}, {order.shippingCountry}
          </p>
        </Card>

        <Card className="p-4 text-sm">
          <p className="text-xs font-medium uppercase text-muted-foreground">
            {t('delivery')}
          </p>
          <p className="mt-2 font-medium">
            {order.deliverySlot ? order.deliverySlot.label : t('noPreference')}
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
            {t('payment')}
          </p>
          <p className="mt-2 font-medium">
            {order.paymentMethod === 'COD'
              ? t('cashOnDelivery')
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
                  className="rounded-lg border p-3 text-sm"
                >
                  <div className="flex justify-between gap-3">
                    <div>
                      <p className="font-medium">{localize(locale, item.productName, item.productNameBn)}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.variantLabel ?? item.unit} × {item.quantity}
                      </p>
                    </div>
                    <p>{formatPrice(item.totalPrice)}</p>
                  </div>

                  {sellerOrder.status === 'DELIVERED' ? (
                    <OrderItemReview orderItem={item} />
                  ) : null}
                </div>
              ))}
            </div>

            <div className="mt-4 flex justify-between border-t pt-3 text-sm">
              <span className="text-muted-foreground">{t('subtotal')}</span>
              <span>{formatPrice(sellerOrder.subtotal)}</span>
            </div>
          </Card>
        ))}
      </div>

      <Card className="mt-4 p-5">
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">{t('subtotal')}</dt>
            <dd>{formatPrice(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">{t('delivery')}</dt>
            <dd>
              {order.deliveryFee === 0
                ? td('orderDetail.free')
                : formatPrice(order.deliveryFee)}
            </dd>
          </div>
          <div className="flex justify-between border-t pt-2 text-base font-semibold">
            <dt>{t('total')}</dt>
            <dd>{formatPrice(order.total)}</dd>
          </div>
        </dl>
      </Card>

      {order.note ? (
        <Card className="mt-4 p-5 text-sm">
          <p className="text-xs font-medium uppercase text-muted-foreground">
            {t('note')}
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
            {cancelling ? t('cancelling') : t('cancelOrder')}
          </Button>
        ) : null}
        <Button asChild variant="ghost">
          <Link href="/account/orders">{t('backToOrders')}</Link>
        </Button>
      </div>
    </div>
  )
}
