'use client'

import { type ReactNode, useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import {
  BadgePercent,
  CheckCircle2,
  Clock,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Snowflake,
  Truck,
} from 'lucide-react'
import toast from 'react-hot-toast'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import ProductReviews from '@/components/reviews/ProductReviews'
import RatingStars from '@/components/home/RatingStars'
import { cn } from '@/lib/utils'
import { ApiError, formatPrice } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { useCart } from '@/lib/cart'
import type { Product, ProductReviewsResult } from '@/types/api'
import { localize } from '@/lib/content'

const storageLabels: Record<string, string> = {
  AMBIENT: 'Ambient',
  CHILLED: 'Keep Chilled',
  FROZEN: 'Keep Frozen',
}

const storageDelivery: Record<string, string> = {
  AMBIENT: 'Standard delivery',
  CHILLED: 'Chilled / temperature-controlled delivery',
  FROZEN: 'Frozen / temperature-controlled delivery',
}

const dietaryLabels: Record<string, string> = {
  VEG: 'Veg',
  NON_VEG: 'Non-Veg',
  EGG: 'Egg',
}

const parseKeyValue = (value?: string | null) => {
  const rows: { label: string; value: string }[] = []
  const plainLines: string[] = []

  for (const rawLine of (value ?? '').split('\n')) {
    const line = rawLine.trim()
    if (!line) continue

    const separator = line.indexOf(':')

    if (separator > 0) {
      rows.push({
        label: line.slice(0, separator).trim(),
        value: line.slice(separator + 1).trim(),
      })
    } else {
      plainLines.push(line)
    }
  }

  return { rows, plainLines }
}

const linesOf = (value?: string | null) =>
  (value ?? '')
    .split('\n')
    .map((line) => line.replace(/^[-•*]\s*/, '').trim())
    .filter(Boolean)

const formatExpiry = (value?: string | null) => {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null

  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export default function FoodDetails({
  product,
  initialReviews,
}: {
  product: Product
  initialReviews?: ProductReviewsResult | null
}) {
  const t = useTranslations('product')
  const locale = useLocale()
  const tc = useTranslations('common')
  const { user } = useAuth()
  const { addItem, adding } = useCart()
  const isOwnProduct = Boolean(
    user?.seller?.id && user.seller.id === product.seller.id,
  )
  const cannotBuyByRole = Boolean(user && user.role !== 'CUSTOMER')

  const defaultVariant =
    product.variants.find((variant) => variant.isDefault) ?? product.variants[0]

  const [variantId, setVariantId] = useState(defaultVariant?.id ?? '')
  const [quantity, setQuantity] = useState(1)
  const [selectedImage, setSelectedImage] = useState(
    product.primaryImage ?? product.images[0]?.url ?? null,
  )
  const [activeTab, setActiveTab] = useState('description')

  const selectedVariant =
    product.variants.find((variant) => variant.id === variantId) ??
    defaultVariant
  const maxStock = selectedVariant?.stock ?? 0
  const lowStockThreshold = product.lowStockThreshold ?? 5
  const isLowStock = maxStock > 0 && maxStock <= lowStockThreshold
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
  const canAddToCart =
    Boolean(selectedVariant) &&
    maxStock > 0 &&
    !isOwnProduct &&
    !cannotBuyByRole

  const addToCart = async () => {
    if (!selectedVariant || !canAddToCart) return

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

  const expiryText = formatExpiry(product.expiryDate)
  const parsedSpecs = parseKeyValue(product.specifications)
  const specRows: { label: string; value: string }[] = []

  if (product.brand) specRows.push({ label: t('brand'), value: product.brand })

  const sizeLabels = product.variants
    .filter((variant) => variant.isActive)
    .map((variant) => variant.label ?? variant.unit)
    .filter(Boolean)

  if (sizeLabels.length > 0) {
    specRows.push({
      label: 'Net weight / Size',
      value: [...new Set(sizeLabels)].join(', '),
    })
  }

  if (product.storageType) {
    specRows.push({
      label: t('storageType'),
      value: storageLabels[product.storageType] ?? product.storageType,
    })
  }
  if (product.storageTemperature) {
    specRows.push({
      label: t('storageTemp'),
      value: product.storageTemperature,
    })
  }
  if (expiryText) specRows.push({ label: t('expiry'), value: expiryText })
  if (product.cutType) specRows.push({ label: 'Cut type', value: product.cutType })
  if (product.sourceFarm) {
    specRows.push({ label: 'Source / Farm', value: product.sourceFarm })
  }

  const packingDateText = formatExpiry(product.packingDate)
  if (packingDateText) {
    specRows.push({
      label: 'Slaughter / Packing date',
      value: packingDateText,
    })
  }
  if (product.shelfLife) {
    specRows.push({ label: 'Shelf life', value: product.shelfLife })
  }
  if (product.volume) specRows.push({ label: 'Volume', value: product.volume })
  if (product.sugarContent) {
    specRows.push({ label: 'Sugar content', value: product.sugarContent })
  }
  if (product.fragrance) {
    specRows.push({ label: 'Fragrance', value: product.fragrance })
  }
  if (product.safetyWarning) {
    specRows.push({ label: 'Safety warning', value: product.safetyWarning })
  }
  specRows.push(...parsedSpecs.rows)

  const benefitLines = linesOf(product.benefits)
  const instructionLines = linesOf(product.instructions)
  const parsedNutrition = parseKeyValue(product.nutritionInfo)
  const hasStorageInfo = Boolean(
    product.storageType || product.storageTemperature || expiryText,
  )
  const hasNutritionInfo = Boolean(
    product.ingredients ||
      product.allergenInfo ||
      product.nutritionInfo ||
      product.sugarContent,
  )

  const tabs: { id: string; label: string; content: ReactNode }[] = []

  tabs.push({
    id: 'description',
    label: t('descriptionTab'),
    content: (
      <div className="space-y-4">
        {product.description ? (
          <p className="whitespace-pre-line text-sm leading-7 text-muted-foreground">
            {localize(locale, product.description, product.descriptionBn)}
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">
            {t('descriptionEmpty')}
          </p>
        )}
        {product.details ? (
          <div className={cn(product.description && 'border-t pt-4')}>
            <h3 className="text-sm font-semibold text-foreground">{t('detailsTitle')}</h3>
            <p className="mt-1.5 whitespace-pre-line text-sm leading-7 text-muted-foreground">
              {product.details}
            </p>
          </div>
        ) : null}
      </div>
    ),
  })

  if (specRows.length > 0 || parsedSpecs.plainLines.length > 0) {
    tabs.push({
      id: 'specifications',
      label: t('specificationsTab'),
      content: (
        <div className="space-y-4">
          {specRows.length > 0 ? (
            <div className="overflow-hidden rounded-lg border">
              <table className="w-full text-sm">
                <tbody>
                  {specRows.map((row, index) => (
                    <tr
                      key={`${row.label}-${index}`}
                      className="border-b last:border-b-0"
                    >
                      <th className="w-2/5 bg-muted/40 px-4 py-2.5 text-left font-medium text-muted-foreground">
                        {row.label}
                      </th>
                      <td className="px-4 py-2.5 text-foreground">
                        {row.value}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}

          {parsedSpecs.plainLines.length > 0 ? (
            <ul className="space-y-1.5 text-sm leading-7 text-muted-foreground">
              {parsedSpecs.plainLines.map((line, index) => (
                <li key={`${line}-${index}`}>{line}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ),
    })
  }

  if (benefitLines.length > 0) {
    tabs.push({
      id: 'benefits',
      label: t('benefitsTab'),
      content: (
        <ul className="space-y-2.5 text-sm leading-relaxed text-muted-foreground">
          {benefitLines.map((line, index) => (
            <li key={`${line}-${index}`} className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>{line}</span>
            </li>
          ))}
        </ul>
      ),
    })
  }

  if (instructionLines.length > 0 || hasStorageInfo) {
    tabs.push({
      id: 'instructions',
      label: t('instructionsTab'),
      content: (
        <div className="space-y-4">
          {instructionLines.length > 0 ? (
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                {t('howToUse')}
              </h3>
              <ul className="mt-2 space-y-1.5 text-sm leading-7 text-muted-foreground">
                {instructionLines.map((line, index) => (
                  <li key={`${line}-${index}`} className="flex items-start gap-2">
                    <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-primary" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {hasStorageInfo ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {product.storageType ? (
                <div className="flex items-start gap-3 rounded-lg border bg-muted/30 p-3.5">
                  <Snowflake className="mt-0.5 size-4 shrink-0 text-sky-600" />
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Storage type
                    </p>
                    <p className="text-sm font-medium text-foreground">
                      {storageLabels[product.storageType] ?? product.storageType}
                    </p>
                  </div>
                </div>
              ) : null}

              {product.storageTemperature ? (
                <div className="flex items-start gap-3 rounded-lg border bg-muted/30 p-3.5">
                  <Snowflake className="mt-0.5 size-4 shrink-0 text-sky-600" />
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Storage temperature
                    </p>
                    <p className="text-sm font-medium text-foreground">
                      {product.storageTemperature}
                    </p>
                  </div>
                </div>
              ) : null}

              {expiryText ? (
                <div className="flex items-start gap-3 rounded-lg border bg-muted/30 p-3.5">
                  <Clock className="mt-0.5 size-4 shrink-0 text-primary" />
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Expiry / Best before
                    </p>
                    <p className="text-sm font-medium text-foreground">
                      {expiryText}
                    </p>
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      ),
    })
  }

  if (hasNutritionInfo) {
    tabs.push({
      id: 'nutrition',
      label: t('nutritionTab'),
      content: (
        <div className="space-y-4">
          {product.ingredients ? (
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                Ingredients
              </h3>
              <p className="mt-1.5 whitespace-pre-line text-sm leading-7 text-muted-foreground">
                {product.ingredients}
              </p>
            </div>
          ) : null}

          {product.allergenInfo ? (
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              <span className="font-semibold">Allergen: </span>
              {product.allergenInfo}
            </div>
          ) : null}

          {product.sugarContent ? (
            <p className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground">
                Sugar content:{' '}
              </span>
              {product.sugarContent}
            </p>
          ) : null}

          {parsedNutrition.rows.length > 0 ? (
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                Nutrition information
              </h3>
              <div className="mt-2 overflow-hidden rounded-lg border">
                <table className="w-full text-sm">
                  <tbody>
                    {parsedNutrition.rows.map((row, index) => (
                      <tr
                        key={`${row.label}-${index}`}
                        className="border-b last:border-b-0"
                      >
                        <th className="w-1/2 bg-muted/40 px-4 py-2.5 text-left font-medium text-muted-foreground">
                          {row.label}
                        </th>
                        <td className="px-4 py-2.5 text-foreground">
                          {row.value}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}

          {parsedNutrition.plainLines.length > 0 ? (
            <p className="whitespace-pre-line text-sm leading-7 text-muted-foreground">
              {parsedNutrition.plainLines.join('\n')}
            </p>
          ) : null}
        </div>
      ),
    })
  }

  tabs.push({
    id: 'delivery',
    label: t('deliveryReturnTab'),
    content: (
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex items-start gap-3 rounded-lg border p-3.5">
            <Truck className="mt-0.5 size-4 shrink-0 text-primary" />
            <div>
              <p className="text-sm font-medium text-foreground">Delivery</p>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Delivery within 1–2 hours · Cash on Delivery available.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-lg border p-3.5">
            <Snowflake className="mt-0.5 size-4 shrink-0 text-sky-600" />
            <div>
              <p className="text-sm font-medium text-foreground">
                Handling
              </p>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {product.storageType
                  ? storageDelivery[product.storageType] ??
                    storageLabels[product.storageType]
                  : 'Standard delivery'}
                {product.storageTemperature
                  ? ` · Store at ${product.storageTemperature}`
                  : ''}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-lg border p-3.5">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
          <div>
            <p className="text-sm font-medium text-foreground">
              Return policy
            </p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {product.returnPolicy ||
                'Contact our support team within 24 hours of delivery if your item arrives damaged or incorrect.'}
            </p>
          </div>
        </div>
      </div>
    ),
  })

  const currentTab = tabs.find((tab) => tab.id === activeTab) ?? tabs[0]

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-10 md:flex-row md:items-start">
        <div className="flex-1 space-y-4">
          <div className="relative mx-auto h-[340px] w-full max-w-[420px] overflow-hidden rounded-xl bg-muted/20 sm:h-[400px] md:mx-0">
            {selectedImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={selectedImage}
                alt={localize(locale, product.name, product.nameBn)}
                className="h-full w-full object-contain p-2"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
                {t('noImage')}
              </div>
            )}
          </div>

          {product.images.length > 1 ? (
            <div className="flex flex-wrap justify-center gap-2 md:justify-start">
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
              {localize(locale, product.category.name, product.category.nameBn)}
            </p>
            <h1 className="text-3xl font-semibold">{localize(locale, product.name, product.nameBn)}</h1>

            <div className="flex flex-wrap items-center gap-2.5">
              <RatingStars
                rating={product.averageRating}
                reviewCount={product.reviewCount}
              />
              <a
                href="#reviews"
                className="text-xs font-semibold text-primary hover:underline"
              >
                {product.reviewCount && product.reviewCount > 0
                  ? `${t('seeReviews')} (${product.reviewCount})`
                  : t('seeReviews')}
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {product.brand ? (
                <span className="rounded-full border bg-background px-2.5 py-0.5 text-xs font-medium text-foreground">
                  Brand: {product.brand}
                </span>
              ) : null}
              {product.storageType ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-700">
                  <Snowflake className="size-3.5" />
                  {storageLabels[product.storageType] ?? product.storageType}
                </span>
              ) : null}
              {product.dietaryType ? (
                <span
                  className={cn(
                    'rounded-full px-2.5 py-0.5 text-xs font-semibold',
                    product.dietaryType === 'VEG'
                      ? 'bg-emerald-50 text-emerald-700'
                      : product.dietaryType === 'NON_VEG'
                        ? 'bg-red-50 text-red-700'
                        : 'bg-amber-50 text-amber-700',
                  )}
                >
                  {dietaryLabels[product.dietaryType] ?? product.dietaryType}
                </span>
              ) : null}
              {product.isHalal ? (
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                  Halal
                </span>
              ) : null}
            </div>

            <p className="text-sm text-muted-foreground">
              {t('soldBy', { seller: product.seller.name })}
            </p>
          </div>

          {product.description ? (
            <p className="max-w-[500px] leading-7">{localize(locale, product.description, product.descriptionBn)}</p>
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
              <p className="text-sm font-medium">{t('chooseOption')}</p>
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

          {maxStock <= 0 ? (
            <p className="inline-flex items-center gap-1.5 text-sm font-medium text-destructive">
              {t('outOfStock')}
            </p>
          ) : isLowStock ? (
            <p className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-600">
              {t('onlyLeft', { count: maxStock })}
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">
              {t('inStock', { count: maxStock })}
            </p>
          )}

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

          {cannotBuyByRole ? (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
              {t('rolePurchaseWarning')}
            </p>
          ) : isOwnProduct ? (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
              {t('ownProduct')}
            </p>
          ) : null}

          <Button
            className="w-full md:w-2/5"
            disabled={!canAddToCart || adding}
            onClick={addToCart}
          >
            <ShoppingCart />
            {cannotBuyByRole
              ? tc('customerOnly')
              : isOwnProduct
                ? tc('ownProduct')
                : adding
                  ? 'Adding…'
                  : t('addToCart')}
          </Button>
        </div>
      </div>

      {tabs.length > 0 ? (
        <Card className="gap-0 overflow-hidden py-0">
          <div
            className="flex gap-1 overflow-x-auto border-b bg-muted/30 px-2 pt-2 [scrollbar-width:none] sm:px-4 [&::-webkit-scrollbar]:hidden"
            role="tablist"
            aria-label="Product details"
          >
            {tabs.map((tab) => {
              const active = tab.id === currentTab?.id

              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'shrink-0 rounded-t-lg border-b-2 px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-colors',
                    active
                      ? 'border-primary bg-background text-primary'
                      : 'border-transparent text-muted-foreground hover:text-foreground',
                  )}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>

          <div className="p-5" role="tabpanel">
            {currentTab?.content}
          </div>
        </Card>
      ) : null}

      <ProductReviews productId={product.id} initialData={initialReviews} />
    </div>
  )
}
