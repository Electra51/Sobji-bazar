'use client'

import { useTranslations } from 'next-intl'
import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import EmptyState from '@/components/dashboard/EmptyState'
import PageHeader from '@/components/dashboard/PageHeader'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ApiError, api } from '@/lib/api'
import type { Paginated, Review } from '@/types/api'

export default function AdminReviewsPage() {
  const t = useTranslations('adminOps')
  const [page, setPage] = useState(1)
  const [data, setData] = useState<Paginated<Review> | null>(null)
  const [loading, setLoading] = useState(true)
  const [pendingId, setPendingId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)

    try {
      setData(
        await api.get<Paginated<Review>>(
          `/api/v1/review/admin?page=${page}&limit=10`,
        ),
      )
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : t('reviews.loadError'),
      )
    } finally {
      setLoading(false)
    }
  }, [page])

  useEffect(() => {
    void load()
  }, [load])

  const toggleVisibility = async (review: Review) => {
    setPendingId(review.id)

    try {
      await api.patch(`/api/v1/review/admin/${review.id}/visibility`, {
        isVisible: !review.isVisible,
      })
      toast.success(
        review.isVisible
          ? t('reviews.hiddenToast')
          : t('reviews.publishedToast'),
      )
      await load()
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : t('reviews.updateError'),
      )
    } finally {
      setPendingId(null)
    }
  }

  return (
    <div>
      <PageHeader
        title={t('reviews.title')}
        description={t('reviews.description')}
      />

      {loading ? (
        <div className="h-72 animate-pulse rounded-xl bg-muted" />
      ) : !data?.items.length ? (
        <EmptyState title={t('reviews.emptyTitle')} />
      ) : (
        <>
          <div className="space-y-3">
            {data.items.map((review) => (
              <Card key={review.id} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{review.product.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {review.customer.name} ·{' '}
                      {new Date(review.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-primary">
                      {'★'.repeat(review.rating)}
                      <span className="text-muted-foreground">
                        {'☆'.repeat(5 - review.rating)}
                      </span>
                    </span>
                    <span
                      className={
                        review.isVisible
                          ? 'rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary'
                          : 'rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground'
                      }
                    >
                      {review.isVisible
                        ? t('reviews.visible')
                        : t('reviews.hidden')}
                    </span>
                  </div>
                </div>

                {review.comment ? (
                  <p className="mt-3 text-sm">{review.comment}</p>
                ) : null}

                <div className="mt-4">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={pendingId === review.id}
                    onClick={() => void toggleVisibility(review)}
                  >
                    {review.isVisible
                      ? t('reviews.hide')
                      : t('reviews.publish')}
                  </Button>
                </div>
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
