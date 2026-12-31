'use client'

import { useState } from 'react'
import { useLocale } from 'next-intl'
import { Pencil, Star, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'

import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { ApiError, api } from '@/lib/api'
import { localize } from '@/lib/content'
import { cn } from '@/lib/utils'
import type {
  OrderItem,
  OrderItemReview as OrderItemReviewData,
} from '@/types/api'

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

export default function OrderItemReview({
  orderItem,
}: {
  orderItem: OrderItem
}) {
  const locale = useLocale()
  const [review, setReview] = useState<OrderItemReviewData | null>(
    orderItem.review ?? null,
  )
  const [editing, setEditing] = useState(false)
  const [rating, setRating] = useState(review?.rating ?? 5)
  const [hovered, setHovered] = useState(0)
  const [comment, setComment] = useState(review?.comment ?? '')
  const [submitting, setSubmitting] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const openForm = () => {
    setRating(review?.rating ?? 5)
    setComment(review?.comment ?? '')
    setEditing(true)
  }

  const submitReview = async () => {
    setSubmitting(true)

    try {
      if (review) {
        const updated = await api.patch<OrderItemReviewData>(
          `/api/v1/review/${review.id}`,
          { rating, comment: comment.trim() },
        )
        setReview({ ...review, ...updated })
        toast.success('Review updated')
      } else {
        const created = await api.post<OrderItemReviewData>('/api/v1/review', {
          orderItemId: orderItem.id,
          rating,
          comment: comment.trim() || undefined,
        })
        setReview(created)
        toast.success('Review submitted')
      }

      setEditing(false)
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : 'Could not save your review.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const deleteReview = async () => {
    if (!review) return
    if (!window.confirm('Delete your review?')) return

    setDeleting(true)

    try {
      await api.delete(`/api/v1/review/${review.id}`)
      setReview(null)
      setEditing(false)
      setRating(5)
      setComment('')
      toast.success('Review deleted')
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : 'Could not delete your review.',
      )
    } finally {
      setDeleting(false)
    }
  }

  if (!orderItem.productId) {
    return null
  }

  if (review && !editing) {
    return (
      <div className="mt-3 rounded-lg border bg-muted/20 p-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <StarRow rating={review.rating} />
              <span className="text-xs font-medium text-muted-foreground">
                {review.rating}/5
              </span>
            </div>
            {review.comment ? (
              <p className="mt-1.5 text-sm leading-relaxed text-foreground/80">
                {review.comment}
              </p>
            ) : (
              <p className="mt-1.5 text-xs italic text-muted-foreground">
                No written comment
              </p>
            )}
            {review.isVisible === false ? (
              <p className="mt-1 text-[11px] font-medium text-amber-600">
                This review is currently hidden by moderation.
              </p>
            ) : null}
          </div>

          <div className="flex shrink-0 gap-1">
            <Button variant="ghost" size="sm" onClick={openForm}>
              <Pencil className="size-3.5" />
              Edit
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-destructive hover:text-destructive"
              disabled={deleting}
              onClick={() => void deleteReview()}
            >
              <Trash2 className="size-3.5" />
              {deleting ? 'Deleting…' : 'Delete'}
            </Button>
          </div>
        </div>
      </div>
    )
  }

  if (!editing) {
    return (
      <div className="mt-3">
        <Button variant="outline" size="sm" onClick={openForm}>
          <Star className="size-3.5" />
          Rate &amp; review
        </Button>
      </div>
    )
  }

  return (
    <div className="mt-3 space-y-3 rounded-lg border bg-muted/20 p-3">
      <p className="text-sm font-medium">
        {review ? 'Edit your review' : 'Rate this product'}
      </p>

      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            aria-label={`${value} star${value === 1 ? '' : 's'}`}
            aria-pressed={rating === value}
            onMouseEnter={() => setHovered(value)}
            onMouseLeave={() => setHovered(0)}
            onClick={() => setRating(value)}
            className="rounded p-0.5 transition-transform hover:scale-110"
          >
            <Star
              className={cn(
                'size-6 transition-colors',
                value <= (hovered || rating)
                  ? 'fill-yellow-400 text-yellow-400'
                  : 'fill-muted text-muted-foreground/30',
              )}
            />
          </button>
        ))}
        <span className="ml-2 text-xs font-medium text-muted-foreground">
          {hovered || rating}/5
        </span>
      </div>

      <Textarea
        value={comment}
        onChange={(event) => setComment(event.target.value)}
        placeholder="Share what you liked about this product (optional)"
        rows={3}
        maxLength={2000}
      />

      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          disabled={submitting}
          onClick={() => void submitReview()}
        >
          {submitting
            ? 'Saving…'
            : review
              ? 'Update review'
              : 'Submit review'}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            setEditing(false)
            setRating(review?.rating ?? 5)
            setComment(review?.comment ?? '')
          }}
        >
          Cancel
        </Button>
      </div>
    </div>
  )
}
