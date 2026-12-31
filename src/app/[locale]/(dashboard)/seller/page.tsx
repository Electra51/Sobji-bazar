'use client'

import { Link } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import {
  Package,
  ShoppingBag,
  Star,
  Store,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import toast from 'react-hot-toast'

import EmptyState from '@/components/dashboard/EmptyState'
import PageHeader from '@/components/dashboard/PageHeader'
import StatCard from '@/components/dashboard/StatCard'
import StatusBadge from '@/components/orders/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ApiError, api, formatPrice } from '@/lib/api'
import type {
  Paginated,
  Product,
  Review,
  SellerEarningsResponse,
  SellerOrderView,
  SellerProfile,
} from '@/types/api'

export default function SellerOverviewPage() {
  const t = useTranslations('sellerPages')
  const [profile, setProfile] = useState<SellerProfile | null>(null)
  const [products, setProducts] = useState<Paginated<Product> | null>(null)
  const [orders, setOrders] = useState<Paginated<SellerOrderView> | null>(null)
  const [pendingOrders, setPendingOrders] = useState(0)
  const [reviews, setReviews] = useState<Paginated<Review> | null>(null)
  const [earnings, setEarnings] = useState<SellerEarningsResponse | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    setLoading(true)

    Promise.all([
      api.get<SellerProfile>('/api/v1/seller/me'),
      api.get<Paginated<Product>>('/api/v1/product/my?limit=5'),
      api.get<Paginated<SellerOrderView>>('/api/v1/order/seller?limit=5'),
      api.get<Paginated<SellerOrderView>>(
        '/api/v1/order/seller?status=PLACED&limit=1',
      ),
      api.get<Paginated<Review>>('/api/v1/review/seller?limit=5'),
      api.get<SellerEarningsResponse>('/api/v1/payout/seller/summary'),
    ])
      .then(
        ([
          profileData,
          productData,
          orderData,
          pendingData,
          reviewData,
          earningsData,
        ]) => {
          if (!active) return
          setProfile(profileData)
          setProducts(productData)
          setOrders(orderData)
          setPendingOrders(pendingData.meta.total)
          setReviews(reviewData)
          setEarnings(earningsData)
        },
      )
      .catch((error) => {
        if (active) {
          toast.error(
            error instanceof ApiError
              ? error.message
              : t('overview.loadError'),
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
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="h-64 animate-pulse rounded-xl bg-muted" />
          <div className="h-64 animate-pulse rounded-xl bg-muted" />
        </div>
      </div>
    )
  }

  return (
    <div>
      <PageHeader
        title={t('overview.title')}
        description={
          profile
            ? `${profile.name} · ${
                profile.isActive
                  ? t('overview.active')
                  : t('overview.inactive')
              }${
                profile.vacationMode
                  ? ` · ${t('overview.vacationMode')}`
                  : ''
              }`
            : undefined
        }
        actions={
          <>
            <Button asChild>
              <Link href="/seller/products/new">
                {t('common.addProduct')}
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/seller/payouts">
                {t('overview.earningsPayouts')}
              </Link>
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={t('overview.unitsSold')}
          value={earnings?.summary.unitsSold ?? 0}
          hint={t('overview.deliveredOrdersHint', {
            count: earnings?.summary.deliveredOrders ?? 0,
          })}
          icon={Package}
        />
        <StatCard
          label={t('overview.grossSales')}
          value={formatPrice(earnings?.summary.grossSales ?? 0)}
          hint={t('overview.deliveredSalesBeforeCommission')}
          icon={TrendingUp}
        />
        <StatCard
          label={t('overview.netEarnings')}
          value={formatPrice(earnings?.summary.netEarnings ?? 0)}
          hint={t('overview.afterCommission', {
            rate: profile?.commissionRate ?? earnings?.seller.commissionRate ?? 0,
            amount: formatPrice(earnings?.summary.commissionTotal ?? 0),
          })}
          icon={Wallet}
        />
        <StatCard
          label={t('overview.pendingPayout')}
          value={formatPrice(earnings?.summary.pendingPayout ?? 0)}
          hint={t('overview.paidOutSoFar', {
            amount: formatPrice(earnings?.summary.paidOut ?? 0),
          })}
          icon={ShoppingBag}
        />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={t('overview.products')}
          value={products?.meta.total ?? 0}
          hint={t('overview.acrossAllStatuses')}
          icon={Package}
        />
        <StatCard
          label={t('overview.orders')}
          value={orders?.meta.total ?? 0}
          hint={t('overview.waitingToBeAccepted', { count: pendingOrders })}
          icon={ShoppingBag}
        />
        <StatCard
          label={t('overview.reviews')}
          value={reviews?.meta.total ?? 0}
          hint={
            profile?.averageRating
              ? t('overview.averageRating', {
                  rating: profile.averageRating.toFixed(1),
                })
              : t('overview.noRatingYet')
          }
          icon={Star}
        />
        <StatCard
          label={t('overview.commission')}
          value={`${profile?.commissionRate ?? 0}%`}
          hint={t('overview.minOrder', {
            amount: formatPrice(profile?.minOrderAmount ?? 0),
          })}
          icon={Store}
        />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">{t('overview.recentOrders')}</h2>
            <Link href="/seller/orders" className="text-xs text-primary">
              {t('common.viewAll')}
            </Link>
          </div>

          {orders?.items.length ? (
            <div className="mt-4 space-y-3">
              {orders.items.map((order) => (
                <Link
                  key={order.id}
                  href={`/seller/orders/${order.id}`}
                  className="flex items-center justify-between gap-3 rounded-md border p-3 text-sm transition-colors hover:border-primary"
                >
                  <div>
                    <p className="font-medium">
                      {order.order.orderNumber}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {order.order.customer.name} ·{' '}
                      {new Date(order.order.placedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <StatusBadge status={order.status} />
                    <p className="mt-1 text-xs font-medium">
                      {formatPrice(order.subtotal)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">
              {t('overview.noOrdersYet')}
            </p>
          )}
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">{t('overview.recentProducts')}</h2>
            <Link href="/seller/products" className="text-xs text-primary">
              {t('common.viewAll')}
            </Link>
          </div>

          {products?.items.length ? (
            <div className="mt-4 space-y-3">
              {products.items.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between gap-3 rounded-md border p-3 text-sm"
                >
                  <div>
                    <p className="font-medium">{product.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {product.category.name}
                    </p>
                  </div>
                  <StatusBadge status={product.status} />
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title={t('overview.noProductsYet')}
              description={t('overview.addFirstProduct')}
              action={
                <Button asChild>
                  <Link href="/seller/products/new">
                    {t('common.addProduct')}
                  </Link>
                </Button>
              }
            />
          )}
        </Card>
      </div>
    </div>
  )
}
