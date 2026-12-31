'use client'

import { Link } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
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
  const t = useTranslations('adminOps')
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
        {t('overview.unavailable')}
      </Card>
    )
  }

  const { counts } = data

  return (
    <div>
      <PageHeader
        title={t('overview.title')}
        description={t('overview.description')}
        actions={
          <>
            <Button asChild>
              <Link href="/admin/seller-applications">
                {t('overview.reviewApplications')}
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/admin/products">{t('overview.reviewProducts')}</Link>
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label={t('overview.stats.users')}
          value={counts.users}
          hint={t('overview.stats.customersHint', { count: counts.customers })}
          icon={UsersRound}
        />
        <StatCard
          label={t('overview.stats.sellers')}
          value={counts.sellers}
          hint={t('overview.stats.pendingApplicationsHint', {
            count: counts.pendingSellerApplications,
          })}
          icon={Store}
        />
        <StatCard
          label={t('overview.stats.products')}
          value={counts.approvedProducts}
          hint={t('overview.stats.hiddenFromStorefrontHint', {
            count: counts.hiddenProducts,
          })}
          icon={Package}
        />
        <StatCard
          label={t('overview.stats.categories')}
          value={counts.categories}
          hint={t('overview.stats.categoriesHint')}
          icon={FolderTree}
        />
        <StatCard
          label={t('overview.stats.pendingApplications')}
          value={counts.pendingSellerApplications}
          hint={t('overview.stats.pendingApplicationsHint')}
          icon={ClipboardCheck}
        />
        <StatCard
          label={t('overview.stats.hiddenProducts')}
          value={counts.hiddenProducts}
          hint={t('overview.stats.hiddenProductsHint')}
          icon={ShoppingBag}
        />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">{t('overview.recentApplications')}</h2>
            <Link
              href="/admin/seller-applications"
              className="text-xs text-primary"
            >
              {t('common.viewAll')}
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
              {t('overview.noPendingApplications')}
            </p>
          )}
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">{t('overview.recentHiddenProducts')}</h2>
            <Link href="/admin/products" className="text-xs text-primary">
              {t('common.viewAll')}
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
                      {t('overview.hidden')}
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
              {t('overview.noHiddenProducts')}
            </p>
          )}
        </Card>
      </div>
    </div>
  )
}
