'use client'

import { MessageSquareText, ShieldCheck, Star } from 'lucide-react'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import { Button } from '@/components/ui/button'
import { ApiError, api } from '@/lib/api'
import { cn } from '@/lib/utils'
import type { ProductReviewsResult, Review } from '@/types/api'

const ReviewStars = ({ rating }: { rating: number }) => (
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

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })

export default function ProductReviews({
  productId,
  initialData,
}: {
  productId: string
  initialData?: ProductReviewsResult | null
}) {
  const [data, setData] = useState<ProductReviewsResult | null>(
    initialData ?? null,
  )
  const [loading, setLoading] = useState(!initialData)
  const [loadingMore, setLoadingMore] = useState(false)

  useEffect(() => {
    if (initialData) return

    let active = true
    setLoading(true)

    api
      .get<ProductReviewsResult>(`/api/v1/review/product/${productId}?limit=5`)
      .then((result) => {
        if (active) setData(result)
      })
      .catch((error) => {
        if (active) {
          toast.error(
            error instanceof ApiError
              ? error.message
              : 'Could not load reviews.',
          )
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [productId, initialData])

  const loadMore = async () => {
    if (!data || loadingMore) return

    setLoadingMore(true)

    try {
      const nextPage = data.meta.page + 1
      const result = await api.get<ProductReviewsResult>(
        `/api/v1/review/product/${productId}?page=${nextPage}&limit=5`,
      )

      setData((current) =>
        current
          ? {
              ...current,
              items: [...current.items, ...result.items],
              meta: result.meta,
              stats: result.stats,
            }
          : result,
      )
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : 'Could not load more reviews.',
      )
    } finally {
      setLoadingMore(false)
    }
  }

  const stats = data?.stats
  const average = stats?.averageRating ?? 0
  const totalReviews = stats?.totalReviews ?? 0
  const distribution = stats?.distribution ?? []
  const reviews: Review[] = data?.items ?? []

  return (
    <section id="reviews" className="scroll-mt-24">
      <div className="rounded-xl border bg-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              Customer reviews &amp; ratings
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Ratings are collected from verified delivered orders.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            <ShieldCheck className="size-3.5" />
            Verified purchases
          </span>
        </div>

        {loading ? (
          <div className="mt-6 space-y-4">
            <div className="h-28 animate-pulse rounded-xl bg-muted" />
            <div className="h-24 animate-pulse rounded-xl bg-muted" />
          </div>
        ) : totalReviews === 0 ? (
          <div className="mt-6 flex flex-col items-center rounded-xl border border-dashed p-8 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <MessageSquareText className="size-5" />
            </span>
            <p className="mt-3 text-sm font-semibold text-foreground">
              No reviews yet
            </p>
            <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">
              Be the first to share your experience. Once your order is
              delivered, you can rate and review this product from My orders.
            </p>
          </div>
        ) : (
          <>
            <div className="mt-6 grid gap-6 sm:grid-cols-[200px_1fr] sm:items-center">
              <div className="flex flex-col items-center justify-center rounded-xl bg-muted/40 p-5 text-center sm:items-start sm:text-left">
                <p className="text-4xl font-extrabold leading-none text-foreground">
                  {average.toFixed(1)}
                </p>
                <div className="mt-2">
                  <ReviewStars rating={Math.round(average)} />
                </div>
                <p className="mt-1.5 text-xs text-muted-foreground">
                  Based on {totalReviews} review{totalReviews === 1 ? '' : 's'}
                </p>
              </div>

              <div className="space-y-2">
                {[5, 4, 3, 2, 1].map((ratingValue) => {
                  const count =
                    distribution.find(
                      (entry) => entry.rating === ratingValue,
                    )?.count ?? 0
                  const percent =
                    totalReviews > 0
                      ? Math.round((count / totalReviews) * 100)
                      : 0

                  return (
                    <div
                      key={ratingValue}
                      className="flex items-center gap-3 text-xs"
                    >
                      <span className="flex w-10 shrink-0 items-center gap-1 font-medium text-muted-foreground">
                        {ratingValue}
                        <Star className="size-3 fill-yellow-400 text-yellow-400" />
                      </span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-yellow-400"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <span className="w-12 shrink-0 text-right tabular-nums text-muted-foreground">
                        {count} ({percent}%)
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="mt-6 space-y-4 border-t pt-5">
              {reviews.map((review) => (
                <article
                  key={review.id}
                  className="rounded-xl border bg-background p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                        {review.customer?.name?.charAt(0).toUpperCase() ?? 'C'}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-foreground">
                          {review.customer?.name ?? 'Customer'}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          Verified purchase · {formatDate(review.createdAt)}
                        </p>
                      </div>
                    </div>
                    <ReviewStars rating={review.rating} />
                  </div>

                  {review.comment ? (
                    <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-foreground/80">
                      {review.comment}
                    </p>
                  ) : null}

                  {review.sellerReply ? (
                    <div className="mt-3 rounded-lg bg-muted/50 p-3 text-sm">
                      <p className="text-xs font-semibold text-foreground">
                        Seller response
                        {review.repliedAt
                          ? ` · ${formatDate(review.repliedAt)}`
                          : ''}
                      </p>
                      <p className="mt-1 whitespace-pre-line leading-relaxed text-muted-foreground">
                        {review.sellerReply}
                      </p>
                    </div>
                  ) : null}
                </article>
              ))}

              {data && data.meta.page < data.meta.totalPages ? (
                <div className="flex justify-center pt-1">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={loadingMore}
                    onClick={() => void loadMore()}
                  >
                    {loadingMore ? 'Loading…' : 'Load more reviews'}
                  </Button>
                </div>
              ) : null}
            </div>
          </>
        )}
      </div>
    </section>
  )
}
