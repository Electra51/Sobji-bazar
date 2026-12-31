'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import EmptyState from '@/components/dashboard/EmptyState'
import PageHeader from '@/components/dashboard/PageHeader'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { ApiError, api } from '@/lib/api'
import type { Paginated, Review } from '@/types/api'

export default function SellerReviewsPage() {
  const t = useTranslations('sellerPages')
  const [page, setPage] = useState(1)
  const [data, setData] = useState<Paginated<Review> | null>(null)
  const [loading, setLoading] = useState(true)
  const [replies, setReplies] = useState<Record<string, string>>({})
  const [pendingId, setPendingId] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    setLoading(true)

    api
      .get<Paginated<Review>>(
        `/api/v1/review/seller?page=${page}&limit=10`,
      )
      .then((result) => {
        if (active) setData(result)
      })
      .catch((error) => {
        if (active) {
          toast.error(
            error instanceof ApiError
              ? error.message
              : t('reviews.loadError'),
          )
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [page, t])

  const submitReply = async (review: Review) => {
    const reply = (replies[review.id] ?? '').trim()

    if (!reply) {
      toast.error(t('reviews.replyRequired'))
      return
    }

    setPendingId(review.id)

    try {
      const updated = await api.patch<Review>(
        `/api/v1/review/seller/${review.id}/reply`,
        { reply },
      )

      setData((current) =>
        current
          ? {
              ...current,
              items: current.items.map((item) =>
                item.id === review.id ? updated : item,
              ),
            }
          : current,
      )
      setReplies((current) => ({ ...current, [review.id]: '' }))
      toast.success(t('reviews.replyPosted'))
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : t('reviews.replyError'),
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
        <EmptyState
          title={t('reviews.noReviewsYet')}
          description={t('reviews.reviewsAppear')}
        />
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
                  <p className="text-sm font-medium text-primary">
                    {'★'.repeat(review.rating)}
                    <span className="text-muted-foreground">
                      {'☆'.repeat(5 - review.rating)}
                    </span>
                  </p>
                </div>

                {review.comment ? (
                  <p className="mt-3 text-sm">{review.comment}</p>
                ) : null}

                {review.sellerReply ? (
                  <div className="mt-4 rounded-md bg-muted/60 p-3 text-sm">
                    <p className="text-xs font-medium text-muted-foreground">
                      {t('reviews.yourReply')}
                    </p>
                    <p className="mt-1">{review.sellerReply}</p>
                  </div>
                ) : (
                  <div className="mt-4 space-y-2">
                    <Textarea
                      rows={2}
                      value={replies[review.id] ?? ''}
                      onChange={(event) =>
                        setReplies((current) => ({
                          ...current,
                          [review.id]: event.target.value,
                        }))
                      }
                      placeholder={t('reviews.replyPlaceholder')}
                    />
                    <Button
                      size="sm"
                      disabled={pendingId === review.id}
                      onClick={() => void submitReply(review)}
                    >
                      {pendingId === review.id
                        ? t('reviews.posting')
                        : t('reviews.postReply')}
                    </Button>
                  </div>
                )}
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
