'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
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
              : 'Could not load your dashboard.',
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
        title={`Welcome back${user?.name ? `, ${user.name.split(' ')[0]}` : ''}`}
        description="Track your orders, manage your delivery address and keep shopping fresh groceries."
        actions={
          <Button asChild>
            <Link href="/">Continue shopping</Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total orders"
          value={totalOrders}
          hint="All orders placed with Pachmisheli"
          icon={ShoppingBag}
        />
        <StatCard
          label="Active orders"
          value={activeOrders}
          hint="Currently being prepared or delivered"
          icon={Package}
        />
        <StatCard
          label="Total spent"
          value={formatPrice(totalSpent)}
          hint="Across your orders"
          icon={CreditCard}
        />
        <StatCard
          label="Delivery address"
          value={savedAddress ? 'Saved' : 'Not added'}
          hint={
            savedAddress
              ? `${savedAddress.city}, ${savedAddress.country}`
              : 'Add an address for faster checkout'
          }
          icon={MapPin}
        />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1.35fr_0.65fr]">
        <Card className="p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold">Recent orders</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Your latest grocery orders and their delivery status
              </p>
            </div>
            <Link
              href="/account/orders"
              className="text-xs font-medium text-primary hover:underline"
            >
              View all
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
                        · {itemCount} item{itemCount === 1 ? '' : 's'}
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
                title="No orders yet"
                description="Browse fresh groceries from local sellers and place your first order."
                action={
                  <Button asChild>
                    <Link href="/shop">Start shopping</Link>
                  </Button>
                }
              />
            </div>
          )}
        </Card>

        <div className="space-y-4">
          <Card className="p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-semibold">Delivery address</h2>
              <Link
                href="/account/addresses"
                className="text-xs font-medium text-primary hover:underline"
              >
                {savedAddress ? 'Edit' : 'Add'}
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
                  No delivery address saved yet.
                </p>
                <Button asChild size="sm" className="mt-3">
                  <Link href="/account/addresses">Add address</Link>
                </Button>
              </div>
            )}
          </Card>

          <Card className="p-5">
            <h2 className="font-semibold">Account details</h2>
            <dl className="mt-3 space-y-2.5 text-sm">
              <div>
                <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                  Name
                </dt>
                <dd className="mt-0.5 font-medium">{user?.name}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                  Email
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
                    {user?.emailVerified ? 'Verified' : 'Not verified'}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-muted-foreground">
                  Account type
                </dt>
                <dd className="mt-0.5 font-medium capitalize">
                  {user?.role.toLowerCase()}
                </dd>
              </div>
            </dl>
          </Card>
        </div>
      </div>
    </div>
  )
}
