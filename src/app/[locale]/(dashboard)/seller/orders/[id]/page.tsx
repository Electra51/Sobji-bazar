'use client'

import { Link } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Package } from 'lucide-react'
import toast from 'react-hot-toast'

import PageHeader from '@/components/dashboard/PageHeader'
import StatusBadge from '@/components/orders/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ApiError, api, formatPrice } from '@/lib/api'
import type { SellerOrderView } from '@/types/api'

export default function SellerOrderDetailPage() {
  const t = useTranslations('sellerPages')
  const params = useParams<{ id: string }>()
  const sellerOrderId = params.id

  const [order, setOrder] = useState<SellerOrderView | null>(null)
  const [loading, setLoading] = useState(true)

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
              : t('orderDetail.loadError'),
          )
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [sellerOrderId, t])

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
        {t('orderDetail.notFound')}
      </Card>
    )
  }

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
        title={t('orderDetail.title', {
          number: order.order.orderNumber,
        })}
        description={t('orderDetail.placed', {
          date: new Date(order.order.placedAt).toLocaleString(),
        })}
        actions={
          <Button asChild variant="outline">
            <Link href="/seller/orders">
              {t('orderDetail.backToOrders')}
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">
        <div className="space-y-4">
          <Card className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-semibold">{t('orderDetail.items')}</h2>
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
                <dt className="text-muted-foreground">
                  {t('orderDetail.subtotal')}
                </dt>
                <dd>{formatPrice(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">
                  {t('orderDetail.commission', {
                    rate: order.commissionRate,
                  })}
                </dt>
                <dd>-{formatPrice(order.commissionAmount)}</dd>
              </div>
              <div className="flex justify-between font-semibold">
                <dt>{t('orderDetail.yourEarning')}</dt>
                <dd>{formatPrice(order.sellerEarning)}</dd>
              </div>
            </dl>

            <div className="mt-4 flex flex-wrap items-center gap-2 border-t pt-4 text-xs">
              <span className="text-muted-foreground">
                {t('orderDetail.paymentLabel')}
              </span>
              <StatusBadge status={order.paymentStatus ?? 'PENDING'} />
              <span className="ml-2 text-muted-foreground">
                {t('orderDetail.payoutStatus')}
              </span>
              <StatusBadge status={order.settlementStatus ?? 'PENDING'} />
              {order.payout ? (
                <span className="text-muted-foreground">
                  ·{' '}
                  {t('orderDetail.paidOn', {
                    date: new Date(
                      order.payout.paidAt,
                    ).toLocaleDateString(),
                  })}
                  {order.payout.reference
                    ? ` · ${t('orderDetail.ref', {
                        ref: order.payout.reference,
                      })}`
                    : ''}
                </span>
              ) : null}
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="font-semibold">{t('orderDetail.deliveryStatus')}</h2>
            <div className="mt-2 flex items-center gap-2 text-sm">
              <StatusBadge status={order.status} />
            </div>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {t('orderDetail.deliveryNote')}
            </p>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="p-5 text-sm">
            <h2 className="font-semibold">{t('orderDetail.customer')}</h2>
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
            <h2 className="font-semibold">
              {t('orderDetail.deliveryAddress')}
            </h2>
            <p className="mt-2 text-muted-foreground">
              {order.order.shippingFullName}
            </p>
            <p className="text-muted-foreground">
              {shippingAddress}, {order.order.shippingCountry}
            </p>
          </Card>

          <Card className="p-5 text-sm">
            <h2 className="font-semibold">{t('orderDetail.payment')}</h2>
            <p className="mt-2 flex flex-wrap items-center gap-1 text-muted-foreground">
              {order.order.paymentMethod === 'COD'
                ? t('orderDetail.cashOnDelivery')
                : order.order.paymentMethod}{' '}
              · <StatusBadge status={order.order.paymentStatus} />
            </p>
          </Card>
        </div>
      </div>
    </div>
  )
}
