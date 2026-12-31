'use client'

import { Link } from '@/i18n/navigation'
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
              : 'Could not load your earnings.',
          )
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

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
        Earnings data is unavailable right now.
      </Card>
    )
  }

  const { summary, topProducts, payouts, seller } = data

  return (
    <div>
      <PageHeader
        title="Earnings & payouts"
        description={`Delivered sales, ${seller.commissionRate}% platform commission and payout history for ${seller.name}.`}
        actions={
          <Button asChild variant="outline">
            <Link href="/seller/orders">View orders</Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Units sold"
          value={summary.unitsSold}
          hint={`${summary.deliveredOrders} delivered order${
            summary.deliveredOrders === 1 ? '' : 's'
          }`}
          icon={Package}
        />
        <StatCard
          label="Gross sales"
          value={formatPrice(summary.grossSales)}
          hint={`Commission deducted: ${formatPrice(summary.commissionTotal)}`}
          icon={TrendingUp}
        />
        <StatCard
          label="Net earnings"
          value={formatPrice(summary.netEarnings)}
          hint={`After ${seller.commissionRate}% platform commission`}
          icon={Wallet}
        />
        <StatCard
          label="Pending payout"
          value={formatPrice(summary.pendingPayout)}
          hint={`Paid out so far: ${formatPrice(summary.paidOut)}`}
          icon={ShoppingBag}
        />
      </div>

      <div className="mt-4 rounded-xl border bg-muted/30 px-4 py-3 text-xs leading-relaxed text-muted-foreground">
        Commission shudhu <strong>delivered</strong> orders er upor kete neya
        hoy. Payout weekly process kora hoy — admin payout complete korle amount
        ta Paid out e chole jay. Ekhon{' '}
        <span className="font-semibold text-foreground">
          {summary.pendingPackages}
        </span>{' '}
        delivered package payout er jonno eligible;{' '}
        <span className="font-semibold text-foreground">
          {summary.inProgressOrders}
        </span>{' '}
        order processing e ache ar{' '}
        <span className="font-semibold text-foreground">
          {summary.cancelledOrders}
        </span>{' '}
        cancelled hoyeche.
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold">Top selling products</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Based on delivered orders
              </p>
            </div>
            <Link
              href="/seller/products"
              className="text-xs font-medium text-primary hover:underline"
            >
              All products
            </Link>
          </div>

          {topProducts.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                title="No delivered sales yet"
                description="Delivered orders will appear here with units sold and sales value."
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
                      {product.unitsSold} unit
                      {product.unitsSold === 1 ? '' : 's'} sold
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
              <h2 className="font-semibold">Payout history</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Payments released by the platform
              </p>
            </div>
          </div>

          {payouts.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                title="No payouts yet"
                description="Once the admin settles your eligible earnings, payout entries will appear here."
              />
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[420px] text-sm">
                <thead className="border-b text-left text-xs text-muted-foreground">
                  <tr>
                    <th className="pb-2 font-medium">Date</th>
                    <th className="pb-2 font-medium">Method</th>
                    <th className="pb-2 font-medium">Reference</th>
                    <th className="pb-2 text-right font-medium">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {payouts.map((payout) => (
                    <tr key={payout.id} className="border-b last:border-0">
                      <td className="py-3 align-top text-xs">
                        {new Date(payout.paidAt).toLocaleDateString()}
                        <p className="mt-0.5 text-[11px] text-muted-foreground">
                          {payout.orderCount} order
                          {payout.orderCount === 1 ? '' : 's'}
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
