'use client'

import { Link } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import {
  Package,
  ShoppingBag,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import toast from 'react-hot-toast'

import EmptyState from '@/components/dashboard/EmptyState'
import PageHeader from '@/components/dashboard/PageHeader'
import StatCard from '@/components/dashboard/StatCard'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ApiError, api, formatPrice } from '@/lib/api'
import type { SellerEarningsResponse } from '@/types/api'

const formatMethod = (value: string) =>
  value
    .toLowerCase()
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (character) => character.toUpperCase())

export default function SellerPayoutsPage() {
  const t = useTranslations('sellerPages')
  const [data, setData] = useState<SellerEarningsResponse | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    api
      .get<SellerEarningsResponse>('/api/v1/payout/seller/summary')
      .then((result) => {
        if (active) setData(result)
      })
      .catch((error) => {
        if (active) {
          toast.error(
            error instanceof ApiError
              ? error.message
              : t('payouts.loadError'),
          )
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [t])

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-20 animate-pulse rounded-xl bg-muted" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-28 animate-pulse rounded-xl bg-muted"
            />
          ))}
        </div>
        <div className="h-64 animate-pulse rounded-xl bg-muted" />
      </div>
    )
  }

  if (!data) {
    return (
      <Card className="p-6 text-sm text-muted-foreground">
        {t('payouts.unavailable')}
      </Card>
    )
  }

  const { summary, topProducts, payouts, seller } = data

  return (
    <div>
      <PageHeader
        title={t('payouts.title')}
        description={t('payouts.description', {
          rate: seller.commissionRate,
          name: seller.name,
        })}
        actions={
          <Button asChild variant="outline">
            <Link href="/seller/orders">{t('payouts.viewOrders')}</Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={t('payouts.unitsSold')}
          value={summary.unitsSold}
          hint={t('payouts.deliveredOrdersHint', {
            count: summary.deliveredOrders,
          })}
          icon={Package}
        />
        <StatCard
          label={t('payouts.grossSales')}
          value={formatPrice(summary.grossSales)}
          hint={t('payouts.commissionDeducted', {
            amount: formatPrice(summary.commissionTotal),
          })}
          icon={TrendingUp}
        />
        <StatCard
          label={t('payouts.netEarnings')}
          value={formatPrice(summary.netEarnings)}
          hint={t('payouts.afterCommission', {
            rate: seller.commissionRate,
          })}
          icon={Wallet}
        />
        <StatCard
          label={t('payouts.pendingPayout')}
          value={formatPrice(summary.pendingPayout)}
          hint={t('payouts.paidOutSoFar', {
            amount: formatPrice(summary.paidOut),
          })}
          icon={ShoppingBag}
        />
      </div>

      <div className="mt-4 rounded-xl border bg-muted/30 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
        {t.rich('payouts.infoNote', {
          eligible: summary.pendingPackages,
          inProgress: summary.inProgressOrders,
          cancelled: summary.cancelledOrders,
          strong: (chunks) => <strong>{chunks}</strong>,
          num: (chunks) => (
            <span className="font-semibold text-foreground">{chunks}</span>
          ),
        })}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold">{t('payouts.topSelling')}</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {t('payouts.basedOnDelivered')}
              </p>
            </div>
            <Link
              href="/seller/products"
              className="text-xs font-medium text-primary hover:underline"
            >
              {t('payouts.allProducts')}
            </Link>
          </div>

          {topProducts.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                title={t('payouts.noDeliveredSales')}
                description={t('payouts.deliveredOrdersAppear')}
              />
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {topProducts.map((product) => (
                <div
                  key={`${product.productId ?? 'unknown'}-${product.name}`}
                  className="flex items-center gap-3 rounded-lg border p-3 text-sm"
                >
                  <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted/40">
                    {product.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <Package className="size-5 text-muted-foreground" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    {product.slug ? (
                      <Link
                        href={`/product/${product.slug}`}
                        className="line-clamp-1 font-medium hover:text-primary"
                      >
                        {product.name}
                      </Link>
                    ) : (
                      <p className="line-clamp-1 font-medium">{product.name}</p>
                    )}
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {t('payouts.unitsSoldItem', {
                        count: product.unitsSold,
                      })}
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-semibold">
                    {formatPrice(product.grossSales)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold">{t('payouts.payoutHistory')}</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {t('payouts.paymentsReleased')}
              </p>
            </div>
          </div>

          {payouts.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                title={t('payouts.noPayoutsYet')}
                description={t('payouts.payoutsEmptyDesc')}
              />
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[420px] text-sm">
                <thead className="border-b text-left text-xs text-muted-foreground">
                  <tr>
                    <th className="pb-2 font-medium">
                      {t('payouts.date')}
                    </th>
                    <th className="pb-2 font-medium">
                      {t('payouts.method')}
                    </th>
                    <th className="pb-2 font-medium">
                      {t('payouts.reference')}
                    </th>
                    <th className="pb-2 text-right font-medium">
                      {t('payouts.amount')}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {payouts.map((payout) => (
                    <tr key={payout.id} className="border-b last:border-0">
                      <td className="py-3 align-top text-xs">
                        {new Date(payout.paidAt).toLocaleDateString()}
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          {t('payouts.orderCount', {
                            count: payout.orderCount,
                          })}
                        </p>
                      </td>
                      <td className="py-3 align-top text-xs">
                        {formatMethod(payout.method)}
                      </td>
                      <td className="py-3 align-top text-xs text-muted-foreground">
                        {payout.reference ?? '—'}
                        {payout.note ? (
                          <p className="mt-0.5">{payout.note}</p>
                        ) : null}
                      </td>
                      <td className="py-3 text-right align-top font-semibold">
                        {formatPrice(payout.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
