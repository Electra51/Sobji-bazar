import Link from 'next/link'
import {
  EllipsisVertical,
  Heart,
  ShoppingCart,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { priceRange } from '@/lib/api'
import type { Product } from '@/types/api'

export default function FoodCard({ product }: { product: Product }) {
  const description = product.description ?? ''
  const shortDescription =
    description.length > 60 ? `${description.slice(0, 60)}...` : description
  const sellerInitial = product.seller.name.charAt(0).toUpperCase()

  return (
    <Card className="w-full max-w-[345px] gap-3 bg-[#F8F9F9] py-0">
      <div className="flex items-center gap-2 px-4 pt-4">
        <div
          aria-label={`Seller ${product.seller.name}`}
          className="flex size-10 items-center justify-center rounded-full bg-[#f44336] font-medium text-white"
        >
          {sellerInitial}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{product.seller.name}</p>
          <p className="text-xs text-muted-foreground">
            {new Date(product.createdAt).toLocaleDateString()}
          </p>
        </div>
        <Button variant="ghost" size="icon" aria-label="More options">
          <EllipsisVertical />
        </Button>
      </div>

      {product.primaryImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={product.primaryImage}
          alt={product.name}
          className="h-48 w-full object-cover"
        />
      ) : (
        <div className="h-48 w-full bg-muted" />
      )}

      <CardContent className="px-4">
        <h3 className="text-xl font-medium">{product.name}</h3>
        {shortDescription ? (
          <p className="mt-1 text-sm text-muted-foreground">
            {shortDescription}
          </p>
        ) : null}
        <p className="mt-2 text-lg font-semibold text-primary">
          {priceRange(product.minPrice, product.maxPrice)}
        </p>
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
          <Link href={`/product/${product.slug}`}>View Details</Link>
        </Button>
      </div>
    </Card>
  )
}
