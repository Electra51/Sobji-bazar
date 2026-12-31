'use client'

import { Link, useRouter } from '@/i18n/navigation'
import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import {
  CreditCard,
  MapPin,
  Package,
  ShoppingBag,
} from 'lucide-react'
import toast from 'react-hot-toast'

import EmptyState from '@/components/dashboard/EmptyState'
import PageHeader from '@/components/dashboard/PageHeader'
import StatCard from '@/components/dashboard/StatCard'
import StatusBadge from '@/components/orders/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ApiError, api, formatPrice } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import type {
  Address,
  Order,
  Paginated,
  SellerApplication,
} from '@/types/api'

export default function AccountOverviewPage() {
  const t = useTranslations()
  const td = useTranslations('dashboardShared')
  const router = useRouter()
  const { user } = useAuth()

  const [orders, setOrders] = useState<Paginated<Order> | null>(null)
  const [addresses, setAddresses] = useState<Address[]>([])
  const [loading, setLoading] = useState(true)
  const [applicationChecked, setApplicationChecked] = useState(false)

  useEffect(() => {
    if (!user) return

    if (user.role !== 'CUSTOMER' || user.seller) {
      setApplicationChecked(true)
      return
    }

    let active = true

    api
      .get<SellerApplication | null>('/api/v1/seller/application')
      .then((application) => {
        if (!active) return

        if (application?.status === 'PENDING') {
          router.replace('/become-seller')
          return
        }

        setApplicationChecked(true)
      })
      .catch(() => {
        if (active) setApplicationChecked(true)
      })

    return () => {
      active = false
    }
  }, [user, router])

  useEffect(() => {
    if (!user || user.role !== 'CUSTOMER') return

    let active = true
    setLoading(true)

    Promise.all([
      api.get<Paginated<Order>>('/api/v1/order?limit=50'),
      api.get<Address[]>('/api/v1/address'),
    ])
      .then(([orderData, addressData]) => {
        if (!active) return
        setOrders(orderData)
        setAddresses(addressData)
      })
      .catch((error) => {
        if (active) {
          toast.error(
            error instanceof ApiError
              ? error.message
              : td('accountOverview.loadError'),
          )
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [user])

  if (loading || !applicationChecked) {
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
          <div className="h-72 animate-pulse rounded-xl bg-muted" />
          <div className="h-72 animate-pulse rounded-xl bg-muted" />
        </div>
      </div>
    )
  }

  const items = orders?.items ?? []
  const recentOrders = items.slice(0, 5)
  const totalOrders = orders?.meta.total ?? items.length
  const activeOrders = items.filter(
    (order) => order.status !== 'DELIVERED' && order.status !== 'CANCELLED',
  ).length
  const totalSpent = items.reduce((sum, order) => sum + order.total, 0)
  const savedAddress = addresses[0] ?? null

  return (
    <div>
      <PageHeader
        title={user?.name ? t('account.welcome', { name: user.name.split(' ')[0] }) : t('account.welcomeGuest')}
        description={t('account.overviewDesc')}
        actions={
          <Button asChild>
            <Link href="/">{t('account.continueShopping')}</Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={t('account.totalOrders')}
          value={totalOrders}
          hint={t('account.totalOrdersHint')}
          icon={ShoppingBag}
        />
        <StatCard
          label={t('account.activeOrders')}
          value={activeOrders}
          hint={t('account.activeOrdersHint')}
          icon={Package}
        />
        <StatCard
          label={t('account.totalSpent')}
          value={formatPrice(totalSpent)}
          hint={t('account.totalSpentHint')}
          icon={CreditCard}
        />
        <StatCard
          label={t('account.deliveryAddress')}
          value={savedAddress ? t('account.saved') : t('account.notAdded')}
          hint={
            savedAddress
              ? `${savedAddress.city}, ${savedAddress.country}`
              : t('account.addAddressHint')
          }
          icon={MapPin}
        />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1.35fr_0.65fr]">
        <Card className="p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold">{t('account.recentOrders')}</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {t('account.recentOrdersHint')}
              </p>
            </div>
            <Link
              href="/account/orders"
              className="text-xs font-medium text-primary hover:underline"
            >
              {t('account.viewAll')}
            </Link>
          </div>

          {recentOrders.length > 0 ? (
            <div className="mt-4 space-y-3">
              {recentOrders.map((order) => {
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
                    className="flex items-center justify-between gap-3 rounded-md border p-3 text-sm transition-colors hover:border-primary"
                  >
                    <div className="min-w-0">
                      <p className="font-medium">{order.orderNumber}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {new Date(order.placedAt).toLocaleDateString()} ·{' '}
                        {order.sellerOrders
                          .map((sellerOrder) => sellerOrder.seller.name)
                          .join(', ')}{' '}
                        · {td('accountOverview.itemCount', { count: itemCount })}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <StatusBadge status={order.status} />
                      <p className="mt-1 text-xs font-medium">
                        {formatPrice(order.total)}
                      </p>
                    </div>
                  </Link>
                )
              })}
            </div>
          ) : (
            <div className="mt-4">
              <EmptyState
                title={t('account.noOrders')}
                description={t('account.noOrdersDesc')}
                action={
                  <Button asChild>
                    <Link href="/shop">{t('account.startShopping')}</Link>
                  </Button>
                }
              />
            </div>
          )}
        </Card>

        <div className="space-y-4">
          <Card className="p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-semibold">{t('account.deliveryAddress')}</h2>
              <Link
                href="/account/addresses"
                className="text-xs font-medium text-primary hover:underline"
              >
                {savedAddress ? t('account.edit') : t('account.add')}
              </Link>
            </div>

            {savedAddress ? (
              <div className="mt-3 rounded-lg border bg-muted/20 p-3 text-sm">
                <p className="font-medium">{savedAddress.fullName}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {savedAddress.phone}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {[
                    savedAddress.addressLine1,
                    savedAddress.addressLine2,
                    savedAddress.city,
                    savedAddress.state,
                    savedAddress.postalCode,
                  ]
                    .filter(Boolean)
                    .join(', ')}
                </p>
              </div>
            ) : (
              <div className="mt-3 rounded-lg border border-dashed p-4 text-center">
                <p className="text-xs text-muted-foreground">
                  {t('account.noAddress')}
                </p>
                <Button asChild size="sm" className="mt-3">
                  <Link href="/account/addresses">{t('account.addAddress')}</Link>
                </Button>
              </div>
            )}
          </Card>

          <Card className="p-5">
            <h2 className="font-semibold">{t('account.accountDetails')}</h2>
            <dl className="mt-3 space-y-2.5 text-sm">
              <div>
                <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                  {t('account.name')}
                </dt>
                <dd className="mt-0.5 font-medium">{user?.name}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                  {t('account.email')}
                </dt>
                <dd className="mt-0.5 flex flex-wrap items-center gap-2 break-all font-medium">
                  {user?.email}
                  <span
                    className={
                      user?.emailVerified
                        ? 'rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary'
                        : 'rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground'
                    }
                  >
                    {user?.emailVerified ? t('account.verified') : t('account.notVerified')}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                  {t('account.accountType')}
                </dt>
                <dd className="mt-0.5 font-medium capitalize">
                  {user ? td(`roles.${user.role.toLowerCase()}`) : null}
                </dd>
              </div>
            </dl>
          </Card>
        </div>
      </div>
    </div>
  )
}
