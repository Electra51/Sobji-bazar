import { Link } from '@/i18n/navigation'

import { Card } from '@/components/ui/card'
import { formatPrice } from '@/lib/api'
import type { Product } from '@/types/api'

export default function VegetableCard({ product }: { product: Product }) {
  const defaultVariant =
    product.variants.find((variant) => variant.isDefault) ?? product.variants[0]
  const price = defaultVariant?.effectivePrice ?? defaultVariant?.price ?? product.minPrice

  return (
    <Link href={`/product/${product.slug}`} className="block">
      <Card className="gap-2 overflow-hidden py-0 transition-shadow hover:shadow-md">
        {product.primaryImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.primaryImage}
            alt={product.name}
            className="h-40 w-full object-cover"
          />
        ) : (
          <div className="h-40 w-full bg-muted" />
        )}
        <div className="space-y-1 px-3 pb-4 text-center">
          <h3 className="text-lg font-semibold">{product.name}</h3>
          {defaultVariant ? (
            <p className="text-sm text-muted-foreground">
              {defaultVariant.label ?? defaultVariant.unit}
            </p>
          ) : null}
          {price != null ? (
            <p className="text-sm font-medium text-primary">
              {formatPrice(price)}
            </p>
          ) : null}
        </div>
      </Card>
    </Link>
  )
}
