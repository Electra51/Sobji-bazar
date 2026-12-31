'use client'

import { useTranslations } from 'next-intl'
import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import EmptyState from '@/components/dashboard/EmptyState'
import PageHeader from '@/components/dashboard/PageHeader'
import StatusBadge from '@/components/orders/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ApiError, api } from '@/lib/api'
import type { Paginated, SellerApplication } from '@/types/api'

const statusOptions = [
  { value: 'PENDING', labelKey: 'statusLabels.PENDING' },
  { value: 'APPROVED', labelKey: 'statusLabels.APPROVED' },
  { value: 'REJECTED', labelKey: 'statusLabels.REJECTED' },
  { value: '', labelKey: 'common.all' },
]

export default function AdminSellerApplicationsPage() {
  const t = useTranslations('adminOps')
  const [status, setStatus] = useState('PENDING')
  const [page, setPage] = useState(1)
  const [data, setData] = useState<Paginated<SellerApplication> | null>(null)
  const [loading, setLoading] = useState(true)
  const [pendingId, setPendingId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)

    const query = new URLSearchParams({
      page: String(page),
      limit: '10',
    })

    if (status) query.set('status', status)

    try {
      setData(
        await api.get<Paginated<SellerApplication>>(
          `/api/v1/seller/applications?${query.toString()}`,
        ),
      )
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : t('applications.loadError'),
      )
    } finally {
      setLoading(false)
    }
  }, [page, status])

  useEffect(() => {
    void load()
  }, [load])

  const approve = async (applicationId: string) => {
    setPendingId(applicationId)

    try {
      await api.patch(`/api/v1/seller/applications/${applicationId}/approve`)
      toast.success(t('applications.approvedToast'))
      await load()
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : t('applications.approveError'),
      )
    } finally {
      setPendingId(null)
    }
  }

  const reject = async (applicationId: string) => {
    const note = window.prompt(t('applications.rejectPrompt'))
    if (note === null) return

    setPendingId(applicationId)

    try {
      await api.patch(
        `/api/v1/seller/applications/${applicationId}/reject`,
        { adminNote: note.trim() || undefined },
      )
      toast.success(t('applications.rejectedToast'))
      await load()
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : t('applications.rejectError'),
      )
    } finally {
      setPendingId(null)
    }
  }

  return (
    <div>
      <PageHeader
        title={t('applications.title')}
        description={t('applications.description')}
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {statusOptions.map((option) => (
          <Button
            key={option.value}
            size="sm"
            variant={status === option.value ? 'default' : 'outline'}
            onClick={() => {
              setStatus(option.value)
              setPage(1)
            }}
          >
            {t(option.labelKey)}
          </Button>
        ))}
      </div>

      {loading ? (
        <div className="h-72 animate-pulse rounded-xl bg-muted" />
      ) : !data?.items.length ? (
        <EmptyState
          title={t('applications.emptyTitle')}
          description={t('applications.emptyDescription')}
        />
      ) : (
        <>
          <div className="space-y-3">
            {data.items.map((application) => (
              <Card key={application.id} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted">
                      {application.logo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={application.logo}
                          alt={t('applications.logoAlt', {
                            name: application.storeName,
                          })}
                          className="h-full w-full object-contain p-1"
                        />
                      ) : (
                        <span className="text-[10px] text-muted-foreground">
                          {t('applications.noLogo')}
                        </span>
                      )}
                    </div>
                    <div>
                      <p className="font-semibold">
                        {application.storeName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {application.user?.name} · {application.user?.email}
                        {application.user?.emailVerified
                          ? t('applications.emailVerified')
                          : ''}
                      </p>
                      {application.storeCategory ? (
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {t('applications.storeCategory', {
                            name: application.storeCategory.name,
                          })}
                        </p>
                      ) : null}
                    </div>
                  </div>
                  <StatusBadge status={application.status} />
                </div>

                {application.description ? (
                  <p className="mt-3 text-sm text-muted-foreground">
                    {application.description}
                  </p>
                ) : null}

                <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                  <p>
                    <span className="text-muted-foreground">
                      {t('applications.contact')}
                    </span>{' '}
                    {application.contactNumber}
                  </p>
                  <p>
                    <span className="text-muted-foreground">
                      {t('applications.address')}
                    </span>{' '}
                    {application.address}
                  </p>
                  <p>
                    <span className="text-muted-foreground">
                      {t('applications.tradeLicense')}
                    </span>{' '}
                    {application.registrationNumber || '—'}
                  </p>
                  <p>
                    <span className="text-muted-foreground">
                      {t('applications.nid')}
                    </span>{' '}
                    {application.nidNumber || '—'}
                  </p>
                  <p>
                    <span className="text-muted-foreground">
                      {t('applications.submitted')}
                    </span>{' '}
                    {new Date(application.createdAt).toLocaleDateString()}
                  </p>
                </div>

                {application.adminNote ? (
                  <p className="mt-2 text-sm text-destructive">
                    {t('applications.adminNote', {
                      note: application.adminNote,
                    })}
                  </p>
                ) : null}

                {application.status === 'PENDING' ? (
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      disabled={pendingId === application.id}
                      onClick={() => void approve(application.id)}
                    >
                      {t('applications.approve')}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-destructive hover:text-destructive"
                      disabled={pendingId === application.id}
                      onClick={() => void reject(application.id)}
                    >
                      {t('applications.reject')}
                    </Button>
                  </div>
                ) : null}
              </Card>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-between text-sm">
            <p className="text-muted-foreground">
              {t('common.pageOf', {
                page: data.meta.page,
                total: Math.max(1, data.meta.totalPages),
              })}
            </p>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
              >
                {t('common.previous')}
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={page >= data.meta.totalPages}
                onClick={() => setPage((current) => current + 1)}
              >
                {t('common.next')}
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
