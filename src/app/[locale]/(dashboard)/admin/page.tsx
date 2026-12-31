'use client'

import { Link } from '@/i18n/navigation'
import { useEffect, useState } from 'react'
import {
  ClipboardCheck,
  FolderTree,
  Package,
  ShoppingBag,
  Store,
  UsersRound,
} from 'lucide-react'
import toast from 'react-hot-toast'

import PageHeader from '@/components/dashboard/PageHeader'
import StatCard from '@/components/dashboard/StatCard'
import StatusBadge from '@/components/orders/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ApiError, api } from '@/lib/api'
import type { AdminDashboard } from '@/types/api'

export default function AdminOverviewPage() {
  const [data, setData] = useState<AdminDashboard | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    api
      .get<AdminDashboard>('/api/v1/admin/dashboard')
      .then((result) => {
        if (active) setData(result)
      })
      .catch((error) => {
        if (active) {
          toast.error(
            error instanceof ApiError
              ? error.message
              : 'Could not load the dashboard.',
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
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-28 animate-pulse rounded-xl bg-muted"
            />
          ))}
        </div>
      </div>
    )
  }

  if (!data) {
    return (
      <Card className="p-6 text-sm text-muted-foreground">
        Dashboard data is unavailable.
      </Card>
    )
  }

  const { counts } = data

  return (
    <div>
      <PageHeader
        title="Overview"
        description="Platform health, approvals and recent activity."
        actions={
          <>
            <Button asChild>
              <Link href="/admin/seller-applications">
                Review applications
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/admin/products">Review products</Link>
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Users"
          value={counts.users}
          hint={`${counts.customers} customers`}
          icon={UsersRound}
        />
        <StatCard
          label="Sellers"
          value={counts.sellers}
          hint={`${counts.pendingSellerApplications} applications pending`}
          icon={Store}
        />
        <StatCard
          label="Products"
          value={counts.approvedProducts}
          hint={`${counts.hiddenProducts} hidden from storefront`}
          icon={Package}
        />
        <StatCard
          label="Categories"
          value={counts.categories}
          hint="Active catalog taxonomy"
          icon={FolderTree}
        />
        <StatCard
          label="Pending applications"
          value={counts.pendingSellerApplications}
          hint="Waiting for review"
          icon={ClipboardCheck}
        />
        <StatCard
          label="Hidden products"
          value={counts.hiddenProducts}
          hint="Hidden from storefront"
          icon={ShoppingBag}
        />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Recent seller applications</h2>
            <Link
              href="/admin/seller-applications"
              className="text-xs text-primary"
            >
              View all
            </Link>
          </div>

          {data.recentSellerApplications.length ? (
            <div className="mt-4 space-y-3">
              {data.recentSellerApplications.map((application) => (
                <div
                  key={application.id}
                  className="rounded-md border p-3 text-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium">
                      {application.storeName}
                    </p>
                    <StatusBadge status="PENDING" />
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {application.user.name} · {application.user.email}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">
              No pending applications.
            </p>
          )}
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Recently hidden products</h2>
            <Link href="/admin/products" className="text-xs text-primary">
              View all
            </Link>
          </div>

          {data.recentHiddenProducts.length ? (
            <div className="mt-4 space-y-3">
              {data.recentHiddenProducts.map((product) => (
                <div
                  key={product.id}
                  className="rounded-md border p-3 text-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium">{product.name}</p>
                    <span className="rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-medium text-red-700">
                      Hidden
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {product.seller.name} ·{' '}
                    {new Date(product.updatedAt ?? product.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">
              No hidden products.
            </p>
          )}
        </Card>
      </div>
    </div>
  )
}
