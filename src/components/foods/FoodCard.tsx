import Link from 'next/link'
import {
  EllipsisVertical,
  Heart,
  ShoppingCart,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import type { Food } from '@/types'

export default function FoodCard({ food }: { food: Food }) {
  const description =
    food.detail.length > 60 ? `${food.detail.slice(0, 60)}...` : food.detail

  return (
    <Card className="w-full max-w-[345px] gap-3 bg-[#F8F9F9] py-0">
      <div className="flex items-center gap-2 px-4 pt-4">
        <div
          aria-label="Seller"
          className="flex size-10 items-center justify-center rounded-full bg-[#f44336] font-medium text-white"
        >
          R
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">
            Shrimp and Chorizo Paella
          </p>
          <p className="text-xs text-muted-foreground">September 14, 2016</p>
        </div>
        <Button variant="ghost" size="icon" aria-label="More options">
          <EllipsisVertical />
        </Button>
      </div>

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={food.defaultImage}
        alt={food.title}
        className="h-48 w-full object-cover"
      />

      <CardContent className="px-4">
        <h3 className="text-xl font-medium">{food.title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </CardContent>

      <div className="flex items-center justify-between border-t px-4 py-3">
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" aria-label="Add to favorites">
            <Heart />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Add to cart">
            <ShoppingCart />
          </Button>
        </div>
        <Button asChild>
          <Link href={`/food-details/${food._id}`}>View Details</Link>
        </Button>
      </div>
    </Card>
  )
}
