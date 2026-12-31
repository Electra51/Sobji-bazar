import { Star } from 'lucide-react'
import { useTranslations } from 'next-intl'

import { cn } from '@/lib/utils'

export default function RatingStars({
  rating,
  reviewCount,
}: {
  rating?: number | null
  reviewCount?: number
}) {
  const t = useTranslations('common')
  const value = rating ?? 0
  const count = reviewCount ?? 0
  const filledStars = Math.round(value)

  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, index) => (
        <Star
          key={index}
          className={cn(
            'size-3.5',
            index < filledStars
              ? 'fill-yellow-400 text-yellow-400'
              : 'fill-muted text-muted-foreground/30',
          )}
        />
      ))}
      <span className="ml-1 text-xs text-muted-foreground">
        {count > 0 ? `(${value.toFixed(2)})` : t('newLabel')}
      </span>
    </div>
  )
}
