'use client'

import { Link } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import PageHeader from '@/components/dashboard/PageHeader'
import StatusBadge, { formatStatus } from '@/components/orders/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ApiError, api, formatPrice } from '@/lib/api'
import type { Order } from '@/types/api'

const adminTransitions: Record<string, string[]> = {
  PLACED: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PACKING', 'CANCELLED'],
  PACKING: ['READY', 'CANCELLED'],
  READY: ['OUT_FOR_DELIVERY', 'CANCELLED'],
  OUT_FOR_DELIVERY: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
}

export default function AdminOrderDetailPage() {
  const t = useTranslations('adminOps')
  const params = useParams<{ id: string }>()
  const orderId = params.id

  const statusLabel = (status: string) =>
    t.has(`statusLabels.${status}`)
      ? t(`statusLabels.${status}`)
      : formatStatus(status)

  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)
  const [updatingPackageId, setUpdatingPackageId] = useState<string | null>(
    null,
  )
  const [bulkUpdating, setBulkUpdating] = useState(false)

  const bulkUpdateStatus = async (
    action: 'CONFIRM' | 'OUT_FOR_DELIVERY' | 'DELIVERED',
  ) => {
    setBulkUpdating(true)

    try {
      await api.patch(`/api/v1/order/admin/${orderId}/bulk-status`, { action })
      const freshOrder = await api.get<Order>(
        `/api/v1/order/admin/${orderId}`,
      )
      setOrder(freshOrder)
      toast.success(
        t('orderDetail.orderMarked', {
          status: t(`orderDetail.bulkStatus.${action}`),
        }),
      )
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : t('orderDetail.updateStatusError'),
      )
    } finally {
      setBulkUpdating(false)
    }
  }

  const updatePackageStatus = async (
    sellerOrderId: string,
    nextStatus: string,
  ) => {
    if (
      nextStatus === 'CANCELLED' &&
      !window.confirm(t('orderDetail.cancelPackageConfirm'))
    ) {
      return
    }

    setUpdatingPackageId(sellerOrderId)

    try {
      await api.patch(
        `/api/v1/order/admin/seller-orders/${sellerOrderId}/status`,
        { status: nextStatus },
      )
      const freshOrder = await api.get<Order>(
        `/api/v1/order/admin/${orderId}`,
      )
      setOrder(freshOrder)
      toast.success(
        t('orderDetail.packageMarked', {
          status: statusLabel(nextStatus).toLowerCase(),
        }),
      )
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : t('orderDetail.updateDeliveryError'),
      )
    } finally {
      setUpdatingPackageId(null)
    }
  }

  useEffect(() => {
    if (!orderId) return

    let active = true
    setLoading(true)

    api
      .get<Order>(`/api/v1/order/admin/${orderId}`)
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
  }, [orderId])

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
    order.shippingAddressLine1,
    order.shippingAddressLine2,
    order.shippingCity,
    order.shippingState,
    order.shippingPostalCode,
  ]
    .filter(Boolean)
    .join(', ')

  return (
    <div>
      <PageHeader
        title={t('orderDetail.title', { orderNumber: order.orderNumber })}
        description={t('orderDetail.placedAt', {
          date: new Date(order.placedAt).toLocaleString(),
        })}
        actions={
          <>
            <StatusBadge status={order.status} />
            <Button asChild variant="outline">
              <Link href="/admin/orders">
                {t('orderDetail.backToOrders')}
              </Link>
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-4 text-sm">
          <p className="text-xs font-medium uppercase text-muted-foreground">
            {t('orderDetail.customer')}
          </p>
          <p className="mt-2 font-medium">{order.customer?.name ?? '—'}</p>
          <p className="text-muted-foreground">{order.customer?.email}</p>
        </Card>

        <Card className="p-4 text-sm">
          <p className="text-xs font-medium uppercase text-muted-foreground">
            {t('orderDetail.shipping')}
          </p>
          <p className="mt-2 font-medium">{order.shippingFullName}</p>
          <p className="text-muted-foreground">{order.shippingPhone}</p>
          <p className="mt-1 text-muted-foreground">
            {shippingAddress}, {order.shippingCountry}
          </p>
        </Card>

        <Card className="p-4 text-sm">
          <p className="text-xs font-medium uppercase text-muted-foreground">
            {t('orderDetail.delivery')}
          </p>
          <p className="mt-2 font-medium">
            {order.deliverySlot
              ? order.deliverySlot.label
              : t('orderDetail.noPreference')}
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
            {t('orderDetail.payment')}
          </p>
          <p className="mt-2 font-medium">
            {order.paymentMethod === 'COD'
              ? t('orderDetail.cashOnDelivery')
              : order.paymentMethod}
          </p>
          <p className="text-muted-foreground">{order.paymentStatus}</p>
        </Card>
      </div>

      {order.status !== 'CANCELLED' ? (
        <Card className="mt-6 p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="font-semibold">
                {t('orderDetail.deliveryActions')}
              </h2>
              <p className="mt-1 max-w-xl text-xs leading-relaxed text-muted-foreground">
                {t('orderDetail.deliveryActionsDescription')}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                disabled={
                  bulkUpdating ||
                  !order.sellerOrders.some((item) => item.status === 'PLACED')
                }
                onClick={() => void bulkUpdateStatus('CONFIRM')}
              >
                {bulkUpdating
                  ? t('orderDetail.updating')
                  : t('orderDetail.confirmOrder')}
              </Button>
              <Button
                variant="outline"
                disabled={
                  bulkUpdating ||
                  !order.sellerOrders.some((item) =>
                    ['PLACED', 'CONFIRMED', 'PACKING', 'READY'].includes(
                      item.status,
                    ),
                  )
                }
                onClick={() => void bulkUpdateStatus('OUT_FOR_DELIVERY')}
              >
                {t('orderDetail.markOutForDelivery')}
              </Button>
              <Button
                disabled={
                  bulkUpdating ||
                  !order.sellerOrders.some(
                    (item) =>
                      item.status !== 'DELIVERED' &&
                      item.status !== 'CANCELLED',
                  )
                }
                onClick={() => void bulkUpdateStatus('DELIVERED')}
              >
                {t('orderDetail.markDelivered')}
              </Button>
            </div>
          </div>
        </Card>
      ) : null}

      <div className="mt-6 space-y-4">
        {order.sellerOrders.map((sellerOrder) => {
          const nextStatuses = adminTransitions[sellerOrder.status] ?? []
          const updating = updatingPackageId === sellerOrder.id

          return (
          <Card key={sellerOrder.id} className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-semibold">{sellerOrder.seller.name}</p>
                <p className="text-xs text-muted-foreground">
                  {t('orderDetail.sellerOrder', {
                    date: new Date(
                      sellerOrder.createdAt ?? order.placedAt,
                    ).toLocaleString(),
                  })}
                </p>
              </div>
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
                      {item.variantLabel ?? item.unit} × {item.quantity} ·{' '}
                      {formatPrice(item.unitPrice)}
                    </p>
                  </div>
                  <p>{formatPrice(item.totalPrice)}</p>
                </div>
              ))}
            </div>

            <dl className="mt-4 grid gap-2 border-t pt-4 text-sm sm:grid-cols-3">
              <div className="flex justify-between sm:block">
                <dt className="text-muted-foreground">
                  {t('orderDetail.subtotal')}
                </dt>
                <dd className="font-medium">
                  {formatPrice(sellerOrder.subtotal)}
                </dd>
              </div>
              <div className="flex justify-between sm:block">
                <dt className="text-muted-foreground">
                  {t('orderDetail.commission', {
                    rate: sellerOrder.commissionRate ?? 0,
                  })}
                </dt>
                <dd className="font-medium">
                  {formatPrice(sellerOrder.commissionAmount ?? 0)}
                </dd>
              </div>
              <div className="flex justify-between sm:block">
                <dt className="text-muted-foreground">
                  {t('orderDetail.sellerEarning')}
                </dt>
                <dd className="font-medium">
                  {formatPrice(sellerOrder.sellerEarning ?? 0)}
                </dd>
              </div>
            </dl>

            <div className="mt-4 flex flex-wrap items-center gap-2 border-t pt-4 text-xs">
              <span className="text-muted-foreground">
                {t('orderDetail.paymentLabel')}
              </span>
              <StatusBadge status={sellerOrder.paymentStatus ?? 'PENDING'} />
              <span className="ml-2 text-muted-foreground">
                {t('orderDetail.payoutLabel')}
              </span>
              <StatusBadge status={sellerOrder.settlementStatus ?? 'PENDING'} />
              {sellerOrder.payout ? (
                <span className="text-muted-foreground">
                  {t('orderDetail.paid', {
                    amount: formatPrice(sellerOrder.payout.amount),
                    date: new Date(
                      sellerOrder.payout.paidAt,
                    ).toLocaleDateString(),
                  })}
                  {sellerOrder.payout.reference
                    ? t('orderDetail.ref', {
                        ref: sellerOrder.payout.reference,
                      })
                    : ''}
                </span>
              ) : null}
            </div>

            {nextStatuses.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-2 border-t pt-4">
                {nextStatuses.map((status) => (
                  <Button
                    key={status}
                    size="sm"
                    variant={status === 'CANCELLED' ? 'outline' : 'default'}
                    disabled={updating}
                    onClick={() =>
                      void updatePackageStatus(sellerOrder.id, status)
                    }
                  >
                    {updating
                      ? t('orderDetail.updating')
                      : status === 'CANCELLED'
                        ? t('orderDetail.cancelPackage')
                        : t.has(`orderDetail.markActions.${status}`)
                          ? t(`orderDetail.markActions.${status}`)
                          : statusLabel(status)}
                  </Button>
                ))}
              </div>
            ) : (
              <p className="mt-4 border-t pt-4 text-xs text-muted-foreground">
                {t('orderDetail.lockedHint', {
                  status: statusLabel(sellerOrder.status).toLowerCase(),
                })}
              </p>
            )}
          </Card>
          )
        })}
      </div>

      <Card className="mt-4 p-5">
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">
              {t('orderDetail.subtotal')}
            </dt>
            <dd>{formatPrice(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">
              {t('orderDetail.deliveryFee')}
            </dt>
            <dd>
              {order.deliveryFee === 0
                ? t('orderDetail.free')
                : formatPrice(order.deliveryFee)}
            </dd>
          </div>
          {order.discount ? (
            <div className="flex justify-between">
              <dt className="text-muted-foreground">
                {t('orderDetail.discount')}
              </dt>
              <dd>-{formatPrice(order.discount)}</dd>
            </div>
          ) : null}
          <div className="flex justify-between border-t pt-2 text-base font-semibold">
            <dt>{t('orderDetail.total')}</dt>
            <dd>{formatPrice(order.total)}</dd>
          </div>
        </dl>
      </Card>

      {order.note ? (
        <Card className="mt-4 p-5 text-sm">
          <p className="text-xs font-medium uppercase text-muted-foreground">
            {t('orderDetail.customerNote')}
          </p>
          <p className="mt-1">{order.note}</p>
        </Card>
      ) : null}
    </div>
  )
}
