'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { BadgePercent, Minus, Plus, ShoppingCart } from 'lucide-react'
import toast from 'react-hot-toast'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { ApiError, formatPrice } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { useCart } from '@/lib/cart'
import type { Product } from '@/types/api'

export default function FoodDetails({ product }: { product: Product }) {
  const router = useRouter()
  const { user } = useAuth()
  const { addItem, adding } = useCart()

  const defaultVariant =
    product.variants.find((variant) => variant.isDefault) ?? product.variants[0]

  const [variantId, setVariantId] = useState(defaultVariant?.id ?? '')
  const [quantity, setQuantity] = useState(1)
  const [selectedImage, setSelectedImage] = useState(
    product.primaryImage ?? product.images[0]?.url ?? null,
  )

  const selectedVariant =
    product.variants.find((variant) => variant.id === variantId) ??
    defaultVariant
  const maxStock = selectedVariant?.stock ?? 0
  const price =
    selectedVariant?.effectivePrice ??
    selectedVariant?.price ??
    product.minPrice
  const originalPrice =
    selectedVariant?.originalPrice ??
    selectedVariant?.price ??
    product.originalMinPrice ??
    null
  const mrp = selectedVariant?.mrp ?? null
  const strikePrice =
    product.weeklyDiscount != null
      ? originalPrice
      : (mrp ?? originalPrice)
  const canAddToCart = Boolean(selectedVariant) && maxStock > 0

  const addToCart = async () => {
    if (!selectedVariant || !canAddToCart) return

    if (!user) {
      toast('Please sign in to add items to your cart.')
      router.push(
        `/login?redirect=${encodeURIComponent(`/product/${product.slug}`)}`,
      )
      return
    }

    try {
      await addItem(selectedVariant.id, quantity)
      toast.success('Added to cart')
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : 'Could not add this item to your cart.',
      )
    }
  }

  const infoSections = [
    { title: 'Specifications', value: product.specifications },
    { title: 'Benefits', value: product.benefits },
    { title: 'Instructions', value: product.instructions },
    { title: 'Details', value: product.details },
  ].filter((section): section is { title: string; value: string } =>
    Boolean(section.value),
  )

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-10 md:flex-row md:items-start">
      <div className="flex-1 space-y-4">
        {selectedImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={selectedImage}
            alt={product.name}
            className="mx-auto block w-full max-w-[420px] rounded-xl object-contain"
          />
        ) : (
          <div className="mx-auto h-[320px] w-full max-w-[420px] rounded-xl bg-muted" />
        )}

        {product.images.length > 1 ? (
          <div className="flex flex-wrap justify-center gap-2">
            {product.images.map((image) => (
              <button
                key={image.id}
                type="button"
                onClick={() => setSelectedImage(image.url)}
                className={cn(
                  'size-16 overflow-hidden rounded-md border-2',
                  selectedImage === image.url
                    ? 'border-primary'
                    : 'border-transparent',
                )}
                aria-label={`View image ${image.sortOrder + 1}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image.url}
                  alt=""
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="flex-1 space-y-6">
        <div className="space-y-2">
          <p className="text-sm font-medium text-primary">
            {product.category.name}
          </p>
          <h1 className="text-3xl font-semibold">{product.name}</h1>
          <p className="text-sm text-muted-foreground">
            Sold by {product.seller.name}
          </p>
        </div>

        {product.description ? (
          <p className="max-w-[500px] leading-7">{product.description}</p>
        ) : null}

        {product.weeklyDiscount ? (
          <div className="inline-flex flex-wrap items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            <BadgePercent className="size-4 shrink-0" />
            <span className="font-semibold">Weekly Discount</span>
            <span className="rounded bg-red-600 px-1.5 py-0.5 text-[11px] font-bold text-white">
              -{product.weeklyDiscount.discountPercent}%
            </span>
            <span className="text-xs text-red-600/80">
              Ends{' '}
              {new Date(product.weeklyDiscount.endAt).toLocaleString('en-GB', {
                day: '2-digit',
                month: 'short',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </div>
        ) : null}

        <div className="flex items-end gap-3">
          <p className="text-3xl font-semibold">
            {price != null ? formatPrice(price) : 'Price unavailable'}
          </p>
          {strikePrice != null && price != null && strikePrice > price ? (
            <p className="text-lg text-muted-foreground line-through">
              {formatPrice(strikePrice)}
            </p>
          ) : null}
        </div>

        {product.variants.length > 1 ? (
          <div className="space-y-2">
            <p className="text-sm font-medium">Choose an option</p>
            <div className="flex flex-wrap gap-2">
              {product.variants.map((variant) => (
                <Button
                  key={variant.id}
                  type="button"
                  size="sm"
                  variant={
                    variant.id === selectedVariant?.id ? 'default' : 'outline'
                  }
                  disabled={variant.stock === 0}
                  onClick={() => {
                    setVariantId(variant.id)
                    setQuantity(1)
                  }}
                >
                  {variant.label ?? variant.unit}
                  {variant.stock === 0 ? ' · out of stock' : ''}
                </Button>
              ))}
            </div>
          </div>
        ) : null}

        <p className="text-sm text-muted-foreground">
          {maxStock > 0
            ? `${maxStock} in stock`
            : 'Currently out of stock'}
        </p>

        <div className="flex items-center gap-6">
          <div className="flex w-[130px] items-center justify-center gap-4 rounded-full border border-[#e1e1e1] py-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={cn(
                'size-7 rounded-full hover:text-primary',
                quantity >= maxStock && 'opacity-40',
              )}
              onClick={() =>
                setQuantity((value) => Math.min(maxStock, value + 1))
              }
              disabled={quantity >= maxStock}
              aria-label="Increase quantity"
            >
              <Plus className="size-4" />
            </Button>
            <span className="w-5 text-center text-lg font-semibold">
              {quantity}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={cn(
                'size-7 rounded-full hover:text-primary',
                quantity <= 1 && 'opacity-40',
              )}
              onClick={() =>
                setQuantity((value) => Math.max(1, value - 1))
              }
              disabled={quantity <= 1}
              aria-label="Decrease quantity"
            >
              <Minus className="size-4" />
            </Button>
          </div>
        </div>

        <Button
          className="w-full md:w-2/5"
          disabled={!canAddToCart || adding}
          onClick={addToCart}
        >
          <ShoppingCart />
          {adding ? 'Adding…' : 'Add To Cart'}
        </Button>
      </div>
      </div>

      {infoSections.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {infoSections.map((section) => (
            <Card key={section.title} className="p-5">
              <h2 className="font-semibold">{section.title}</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-7 text-muted-foreground">
                {section.value}
              </p>
            </Card>
          ))}
        </div>
      ) : null}
    </div>
  )
}
