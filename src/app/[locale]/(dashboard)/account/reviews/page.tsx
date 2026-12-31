'use client'

import { Link } from '@/i18n/navigation'
import { useCallback, useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { Pencil, Star, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'

import EmptyState from '@/components/dashboard/EmptyState'
import PageHeader from '@/components/dashboard/PageHeader'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { ApiError, api } from '@/lib/api'
import { cn } from '@/lib/utils'
import type { Paginated, Review } from '@/types/api'

const StarRow = ({ rating }: { rating: number }) => (
  <span className="inline-flex items-center gap-0.5">
    {Array.from({ length: 5 }).map((_, index) => (
      <Star
        key={index}
        className={cn(
          'size-4',
          index < rating
            ? 'fill-yellow-400 text-yellow-400'
            : 'fill-muted text-muted-foreground/30',
        )}
      />
    ))}
  </span>
)

export default function MyReviewsPage() {
  const t = useTranslations('account')
  const td = useTranslations('dashboardShared')
  const [page, setPage] = useState(1)
  const [data, setData] = useState<Paginated<Review> | null>(null)
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [pendingId, setPendingId] = useState<string | null>(null)

  const loadReviews = useCallback(async (targetPage: number) => {
    setLoading(true)

    try {
      setData(
        await api.get<Paginated<Review>>(
          `/api/v1/review/my?page=${targetPage}&limit=10`,
        ),
      )
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
: td('reviews.loadError'),
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadReviews(page)
  }, [page, loadReviews])

  const startEdit = (review: Review) => {
    setEditingId(review.id)
    setRating(review.rating)
    setComment(review.comment ?? '')
  }

  const saveEdit = async (review: Review) => {
    setPendingId(review.id)

    try {
      const updated = await api.patch<Review>(`/api/v1/review/${review.id}`, {
        rating,
        comment: comment.trim(),
      })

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
      setEditingId(null)
      toast.success(t('updateReview'))
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : td('reviews.updateError'),
      )
    } finally {
      setPendingId(null)
    }
  }

  const deleteReview = async (review: Review) => {
    if (!window.confirm(td('reviews.deleteConfirm'))) return

    setPendingId(review.id)

    try {
      await api.delete(`/api/v1/review/${review.id}`)
      setData((current) =>
        current
          ? {
              ...current,
              items: current.items.filter((item) => item.id !== review.id),
              meta: {
                ...current.meta,
                total: Math.max(0, current.meta.total - 1),
              },
            }
          : current,
      )
      toast.success(t('delete'))
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : td('reviews.deleteError'),
      )
    } finally {
      setPendingId(null)
    }
  }

  return (
    <div>
      <PageHeader
        title={t('myReviews')}
        description={t('myReviewsDesc')}
        actions={
          <Button asChild variant="outline">
            <Link href="/account/orders">{t('viewOrders')}</Link>
          </Button>
        }
      />

      {loading ? (
        <div className="space-y-3">
          <div className="h-32 animate-pulse rounded-xl bg-muted" />
          <div className="h-32 animate-pulse rounded-xl bg-muted" />
        </div>
      ) : !data?.items.length ? (
        <EmptyState
          title={t('noReviews')}
          description={t('noReviewsDesc')}
          action={
            <Button asChild>
              <Link href="/account/orders">{t('goOrders')}</Link>
            </Button>
          }
        />
      ) : (
        <>
          <div className="space-y-3">
            {data.items.map((review) => {
              const editing = editingId === review.id
              const pending = pendingId === review.id

              return (
                <Card key={review.id} className="p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        href={`/product/${review.product.slug}`}
                        className="font-medium text-foreground hover:text-primary"
                      >
                        {review.product.name}
                      </Link>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {t('reviewedOn', { date: new Date(review.createdAt).toLocaleDateString() })}
                      </p>
                    </div>
                    {!editing ? <StarRow rating={review.rating} /> : null}
                  </div>

                  {editing ? (
                    <div className="mt-4 space-y-3">
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((value) => (
                          <button
                            key={value}
                            type="button"
                            aria-label={td('reviews.starLabel', { value })}
                            onClick={() => setRating(value)}
                            className="rounded p-0.5 transition-transform hover:scale-110"
                          >
                            <Star
                              className={cn(
                                'size-6',
                                value <= rating
                                  ? 'fill-yellow-400 text-yellow-400'
                                  : 'fill-muted text-muted-foreground/30',
                              )}
                            />
                          </button>
                        ))}
                        <span className="ml-2 text-xs text-muted-foreground">
                          {rating}/5
                        </span>
                      </div>

                      <Textarea
                        value={comment}
                        onChange={(event) => setComment(event.target.value)}
                        rows={3}
                        maxLength={2000}
                        placeholder={td('reviews.commentPlaceholder')}
                      />

                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          disabled={pending}
                          onClick={() => void saveEdit(review)}
                        >
                          {pending ? t('saving') : t('updateReview')}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setEditingId(null)}
                        >
                          {t('cancel')}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      {review.comment ? (
                        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-foreground/80">
                          {review.comment}
                        </p>
                      ) : (
                        <p className="mt-3 text-xs italic text-muted-foreground">
                          {t('noComment')}
                        </p>
                      )}

                      {!review.isVisible ? (
                        <p className="mt-2 text-xs font-medium text-amber-600">
                          {t('hiddenModeration')}
                        </p>
                      ) : null}

                      {review.sellerReply ? (
                        <div className="mt-3 rounded-lg bg-muted/50 p-3 text-sm">
                          <p className="text-xs font-semibold text-foreground">
                            {t('sellerResponse')}
                          </p>
                          <p className="mt-1 whitespace-pre-line leading-relaxed text-muted-foreground">
                            {review.sellerReply}
                          </p>
                        </div>
                      ) : null}

                      <div className="mt-4 flex flex-wrap gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => startEdit(review)}
                        >
                          <Pencil className="size-3.5" />
                          {t('editReview')}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive"
                          disabled={pending}
                          onClick={() => void deleteReview(review)}
                        >
                          <Trash2 className="size-3.5" />
                          {pending ? t('deleting') : t('delete')}
                        </Button>
                      </div>
                    </>
                  )}
                </Card>
              )
            })}
          </div>

          {data.meta.totalPages > 1 ? (
            <div className="mt-6 flex items-center justify-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
              >
                {td('reviews.previous')}
              </Button>
              <span className="text-xs text-muted-foreground">
                {td('reviews.pageInfo', { page: data.meta.page, total: data.meta.totalPages })}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= data.meta.totalPages}
                onClick={() =>
                  setPage((current) =>
                    Math.min(data.meta.totalPages, current + 1),
                  )
                }
              >
                {td('reviews.next')}
              </Button>
            </div>
          ) : null}
        </>
      )}
    </div>
  )
}
