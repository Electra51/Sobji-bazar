'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import toast from 'react-hot-toast'

import { Button } from '@/components/ui/button'
import { ApiError, formatPrice } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { useCart } from '@/lib/cart'
import { cn } from '@/lib/utils'
import type { Product } from '@/types/api'

interface ProductGroup {
  category: { id: string; name: string; slug: string }
  products: Product[]
}

function ProductCard({ product }: { product: Product }) {
  const router = useRouter()
  const pathname = usePathname()
  const { user } = useAuth()
  const { addItem } = useCart()

  const variants = product.variants.filter((variant) => variant.isActive)
  const defaultVariant =
    variants.find((variant) => variant.isDefault) ?? variants[0]

  const [variantId, setVariantId] = useState(defaultVariant?.id ?? '')
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    if (
      variantId &&
      product.variants.some(
        (variant) => variant.isActive && variant.id === variantId,
      )
    ) {
      return
    }

    setVariantId(defaultVariant?.id ?? '')
  }, [defaultVariant?.id, product.variants, variantId])

  const selectedVariant =
    variants.find((variant) => variant.id === variantId) ?? defaultVariant
  const image =
    product.primaryImage ??
    product.images?.find((item) => item.isPrimary)?.url ??
    product.images?.[0]?.url ??
    null
  const price = selectedVariant?.effectivePrice ?? selectedVariant?.price ?? product.minPrice
  const unitLabel = selectedVariant?.label ?? selectedVariant?.unit ?? ''
  const outOfStock = !selectedVariant || selectedVariant.stock <= 0

  const addToBag = async () => {
    if (!selectedVariant || outOfStock) return

    if (!user) {
      toast('Please sign in to add items to your cart.')
      router.push(`/login?redirect=${encodeURIComponent(pathname || '/')}`)
      return
    }

    setAdding(true)

    try {
      await addItem(selectedVariant.id, 1)
      toast.success('Added to cart')
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : 'Could not add this item to your cart.',
      )
    } finally {
      setAdding(false)
    }
  }

  return (
    <article className="flex w-[200px] shrink-0 snap-start flex-col items-center border-r p-4 text-center last:border-r-0 sm:w-[220px]">
      <Link
        href={`/product/${product.slug}`}
        className="flex w-full flex-col items-center"
      >
        <div className="relative h-28 w-full overflow-hidden">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={image}
              alt={product.name}
              className="h-full w-full object-contain transition-transform duration-300 hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center rounded-md bg-muted text-[10px] text-muted-foreground">
              No image
            </div>
          )}
        </div>

        <p className="mt-2 text-[11px] italic text-muted-foreground">
          Delivery 1-2 hours
        </p>
        <h3 className="mt-1 line-clamp-2 min-h-10 text-sm font-semibold leading-snug text-foreground">
          {product.name}
        </h3>
      </Link>

      <div className="mt-2 flex flex-wrap items-baseline justify-center gap-1">
        <span className="text-base font-bold text-red-600">
          {price != null ? formatPrice(price) : '—'}
        </span>
        {unitLabel ? (
          <span className="text-[11px] text-muted-foreground">
            Per {unitLabel}
          </span>
        ) : null}
      </div>

      <div className="mt-auto w-full pt-3">
        {variants.length > 1 ? (
          <select
            value={variantId}
            onChange={(event) => setVariantId(event.target.value)}
            aria-label={`Choose variant for ${product.name}`}
            className="mx-auto mb-2 flex h-8 w-full max-w-[130px] rounded-md border border-input bg-background px-2 text-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            {variants.map((variant) => (
              <option
                key={variant.id}
                value={variant.id}
                disabled={variant.stock <= 0}
              >
                {variant.label ?? variant.unit}
                {variant.stock <= 0 ? ' (Out of stock)' : ''}
              </option>
            ))}
          </select>
        ) : null}

        <Button
          type="button"
          className="h-9 w-full rounded-full bg-primary text-xs font-semibold text-primary-foreground hover:bg-primary/90"
          disabled={outOfStock || adding}
          onClick={() => void addToBag()}
        >
          <Plus className="size-4" />
          {adding ? 'Adding…' : outOfStock ? 'Out of Stock' : 'Add to Cart'}
        </Button>
      </div>
    </article>
  )
}

export default function DailyNecessitiesTabs({
  groups,
}: {
  groups: ProductGroup[]
}) {
  const [activeId, setActiveId] = useState(groups[0]?.category.id ?? '')
  const railRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  const activeGroup =
    groups.find((group) => group.category.id === activeId) ?? groups[0]
  const products = activeGroup?.products ?? []

  const updateArrows = useCallback(() => {
    const rail = railRef.current
    if (!rail) return

    setCanScrollLeft(rail.scrollLeft > 4)
    setCanScrollRight(rail.scrollLeft + rail.clientWidth < rail.scrollWidth - 4)
  }, [])

  useEffect(() => {
    const rail = railRef.current
    if (rail) rail.scrollLeft = 0

    const frame = window.requestAnimationFrame(updateArrows)
    return () => window.cancelAnimationFrame(frame)
  }, [activeId, updateArrows])

  useEffect(() => {
    window.addEventListener('resize', updateArrows)
    return () => window.removeEventListener('resize', updateArrows)
  }, [updateArrows])

  const scroll = (direction: number) => {
    const rail = railRef.current
    if (!rail) return

    rail.scrollBy({
      left: direction * Math.max(rail.clientWidth * 0.8, 320),
      behavior: 'smooth',
    })
  }

  if (groups.length === 0 || !activeGroup) {
    return null
  }

  return (
    <div>
      <div
        className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        role="tablist"
        aria-label="Daily necessities categories"
      >
        {groups.map((group) => {
          const active = group.category.id === activeGroup.category.id

          return (
            <button
              key={group.category.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveId(group.category.id)}
              className={cn(
                'shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-colors',
                active
                  ? 'bg-yellow-400 font-semibold text-foreground'
                  : 'border bg-white text-muted-foreground hover:text-foreground',
              )}
            >
              {group.category.name}
            </button>
          )
        })}
      </div>

      <div className="relative mt-3">
        <div className="overflow-hidden rounded-xl border bg-white">
          <div
            ref={railRef}
            onScroll={updateArrows}
            className="flex snap-x overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            role="tabpanel"
            aria-label={activeGroup.category.name}
          >
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>

        {canScrollLeft ? (
          <button
            type="button"
            onClick={() => scroll(-1)}
            aria-label="Scroll left"
            className="absolute top-1/2 left-1 z-10 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-yellow-400 text-foreground shadow-md transition-colors hover:bg-yellow-300"
          >
            <ChevronLeft className="size-5" />
          </button>
        ) : null}

        {canScrollRight ? (
          <button
            type="button"
            onClick={() => scroll(1)}
            aria-label="Scroll right"
            className="absolute top-1/2 right-1 z-10 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-yellow-400 text-foreground shadow-md transition-colors hover:bg-yellow-300"
          >
            <ChevronRight className="size-5" />
          </button>
        ) : null}
      </div>
    </div>
  )
}
