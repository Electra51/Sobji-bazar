'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslations } from 'next-intl'
import {
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import toast from 'react-hot-toast'

import AllFoods from '@/components/foods/AllFoods'
import { Button } from '@/components/ui/button'
import { ApiError, api, formatPrice } from '@/lib/api'
import { cn } from '@/lib/utils'
import type { Category, Paginated, Product } from '@/types/api'

type SortOption = 'newest' | 'name' | 'price_asc' | 'price_desc'

interface ShopBrowserProps {
  categories: Category[]
  initialSearch?: string
  initialCategoryIds?: string[]
  initialProducts: Product[]
  initialTotal: number
  initialTotalPages: number
  priceBounds: { min: number; max: number }
  limit: number
}

export default function ShopBrowser({
  categories,
  initialSearch = '',
  initialCategoryIds = [],
  initialProducts,
  initialTotal,
  initialTotalPages,
  priceBounds,
  limit,
}: ShopBrowserProps) {
  const t = useTranslations()
  const [products, setProducts] = useState(initialProducts)
  const [total, setTotal] = useState(initialTotal)
  const [totalPages, setTotalPages] = useState(initialTotalPages)
  const [loading, setLoading] = useState(false)

  const [search, setSearch] = useState(initialSearch)
  const [selectedCategories, setSelectedCategories] =
    useState<string[]>(initialCategoryIds)
  const [expandedCategories, setExpandedCategories] = useState<
    Record<string, boolean>
  >({})
  const [draftMin, setDraftMin] = useState(priceBounds.min)
  const [draftMax, setDraftMax] = useState(priceBounds.max)
  const [appliedMin, setAppliedMin] = useState(priceBounds.min)
  const [appliedMax, setAppliedMax] = useState(priceBounds.max)
  const [inStock, setInStock] = useState(false)
  const [onSale, setOnSale] = useState(false)
  const [sort, setSort] = useState<SortOption>('newest')
  const [page, setPage] = useState(1)
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  const isFirstRender = useRef(true)
  const requestId = useRef(0)

  const priceDirty = draftMin !== appliedMin || draftMax !== appliedMax
  const hasActiveFilters =
    search.trim().length > 0 ||
    selectedCategories.length > 0 ||
    inStock ||
    onSale ||
    appliedMin > priceBounds.min ||
    appliedMax < priceBounds.max

  const loadProducts = useCallback(async () => {
    const currentRequest = ++requestId.current
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
      sort,
    })

    if (search.trim()) {
      params.set('search', search.trim())
    }

    if (selectedCategories.length > 0) {
      params.set('categoryIds', selectedCategories.join(','))
    }

    if (appliedMin > priceBounds.min) {
      params.set('minPrice', String(appliedMin))
    }

    if (appliedMax < priceBounds.max) {
      params.set('maxPrice', String(appliedMax))
    }

    if (inStock) params.set('inStock', 'true')
    if (onSale) params.set('onSale', 'true')

    setLoading(true)

    try {
      const data = await api.get<Paginated<Product>>(
        `/api/v1/product?${params.toString()}`,
      )

      if (currentRequest !== requestId.current) return

      setProducts(data.items)
      setTotal(data.meta.total)
      setTotalPages(Math.max(1, data.meta.totalPages))
    } catch (error) {
      if (currentRequest !== requestId.current) return

      toast.error(
        error instanceof ApiError
          ? error.message
          : 'Could not load products.',
      )
    } finally {
      if (currentRequest === requestId.current) {
        setLoading(false)
      }
    }
  }, [
    page,
    limit,
    sort,
    search,
    selectedCategories,
    appliedMin,
    appliedMax,
    inStock,
    onSale,
    priceBounds.min,
    priceBounds.max,
  ])

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }

    void loadProducts()
  }, [loadProducts])

  const toggleCategory = (categoryId: string) => {
    setSelectedCategories((current) =>
      current.includes(categoryId)
        ? current.filter((id) => id !== categoryId)
        : [...current, categoryId],
    )
    setPage(1)
  }

  const toggleExpanded = (categoryId: string) => {
    setExpandedCategories((current) => ({
      ...current,
      [categoryId]: !current[categoryId],
    }))
  }

  const applyPrice = () => {
    setAppliedMin(draftMin)
    setAppliedMax(draftMax)
    setPage(1)
  }

  const clearFilters = () => {
    setSearch('')
    setSelectedCategories([])
    setInStock(false)
    setOnSale(false)
    setDraftMin(priceBounds.min)
    setDraftMax(priceBounds.max)
    setAppliedMin(priceBounds.min)
    setAppliedMax(priceBounds.max)
    setSort('newest')
    setPage(1)
  }

  const priceRange = priceBounds.max - priceBounds.min
  const minPercent =
    priceRange > 0
      ? ((draftMin - priceBounds.min) / priceRange) * 100
      : 0
  const maxPercent =
    priceRange > 0
      ? ((draftMax - priceBounds.min) / priceRange) * 100
      : 100
  const thumbClass =
    'pointer-events-none absolute inset-0 h-5 w-full cursor-pointer appearance-none bg-transparent [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-foreground [&::-moz-range-thumb]:bg-background [&::-moz-range-thumb]:shadow-sm [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-foreground [&::-webkit-slider-thumb]:bg-background [&::-webkit-slider-thumb]:shadow-sm'

  const filtersPanel = (
    <div className="space-y-8">
      <div>
        <h2 className="text-sm font-bold tracking-wide text-foreground uppercase">
          Product Categories
        </h2>

        {categories.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">
            No categories yet.
          </p>
        ) : (
          <ul className="mt-3 space-y-0.5">
            {categories.map((category) => {
              const children = category.children ?? []
              const expanded = Boolean(expandedCategories[category.id])
              const checked = selectedCategories.includes(category.id)

              return (
                <li key={category.id}>
                  <div className="flex items-center justify-between gap-2">
                    <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleCategory(category.id)}
                        className="size-4 shrink-0 cursor-pointer rounded border-input accent-foreground"
                      />
                      <span className="truncate">{category.name}</span>
                    </label>
                    {children.length > 0 ? (
                      <button
                        type="button"
                        onClick={() => toggleExpanded(category.id)}
                        aria-label={
                          expanded
                            ? `Collapse ${category.name}`
                            : `Expand ${category.name}`
                        }
                        aria-expanded={expanded}
                        className="flex size-6 shrink-0 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                      >
                        {expanded ? (
                          <Minus className="size-4" />
                        ) : (
                          <Plus className="size-4" />
                        )}
                      </button>
                    ) : null}
                  </div>

                  {children.length > 0 && expanded ? (
                    <ul className="ml-7 space-y-0.5 border-l pl-3">
                      {children.map((child) => (
                        <li key={child.id}>
                          <label className="flex cursor-pointer items-center gap-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground">
                            <input
                              type="checkbox"
                              checked={selectedCategories.includes(child.id)}
                              onChange={() => toggleCategory(child.id)}
                              className="size-4 shrink-0 cursor-pointer rounded border-input accent-foreground"
                            />
                            <span className="truncate">{child.name}</span>
                          </label>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              )
            })}
          </ul>
        )}
      </div>

      <div>
        <h2 className="text-sm font-bold tracking-wide text-foreground uppercase">
          Filter by Price
        </h2>

        <div className="relative mt-5 h-5">
          <div className="absolute top-1/2 right-0 left-0 h-1 -translate-y-1/2 rounded-full bg-muted-foreground/25" />
          <div
            className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-foreground"
            style={{
              left: `${minPercent}%`,
              width: `${Math.max(0, maxPercent - minPercent)}%`,
            }}
          />
          <input
            type="range"
            min={priceBounds.min}
            max={priceBounds.max}
            step={1}
            value={draftMin}
            onChange={(event) =>
              setDraftMin(Math.min(Number(event.target.value), draftMax))
            }
            aria-label={t('shopExtra.minPrice')}
            className={thumbClass}
            style={{ zIndex: draftMin >= draftMax ? 30 : 20 }}
          />
          <input
            type="range"
            min={priceBounds.min}
            max={priceBounds.max}
            step={1}
            value={draftMax}
            onChange={(event) =>
              setDraftMax(Math.max(Number(event.target.value), draftMin))
            }
            aria-label={t('shopExtra.maxPrice')}
            className={thumbClass}
            style={{ zIndex: 10 }}
          />
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            Price:{' '}
            <span className="font-semibold text-foreground">
              {formatPrice(draftMin)} — {formatPrice(draftMax)}
            </span>
          </p>
          <button
            type="button"
            onClick={applyPrice}
            disabled={!priceDirty || loading}
            className="text-xs font-bold tracking-wide text-foreground uppercase transition-opacity hover:underline disabled:cursor-not-allowed disabled:opacity-40"
          >
            Filter
          </button>
        </div>
      </div>

      <div>
        <h2 className="text-sm font-bold tracking-wide text-foreground uppercase">
          Product Status
        </h2>

        <div className="mt-3 space-y-0.5">
          <label className="flex cursor-pointer items-center gap-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground">
            <input
              type="checkbox"
              checked={inStock}
              onChange={(event) => {
                setInStock(event.target.checked)
                setPage(1)
              }}
              className="size-4 shrink-0 cursor-pointer rounded border-input accent-foreground"
            />
            <span>{t('shop.inStock')}</span>
          </label>
          <label className="flex cursor-pointer items-center gap-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground">
            <input
              type="checkbox"
              checked={onSale}
              onChange={(event) => {
                setOnSale(event.target.checked)
                setPage(1)
              }}
              className="size-4 shrink-0 cursor-pointer rounded border-input accent-foreground"
            />
            <span>{t('shop.onSale')}</span>
          </label>
        </div>
      </div>
    </div>
  )

  const startItem = total === 0 ? 0 : (page - 1) * limit + 1
  const endItem = Math.min(page * limit, total)

  return (
    <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
      <aside className="hidden w-[280px] shrink-0 rounded-xl border bg-card p-5 lg:sticky lg:top-24 lg:block">
        {filtersPanel}
      </aside>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="lg:hidden"
              onClick={() => setMobileFiltersOpen((open) => !open)}
              aria-expanded={mobileFiltersOpen}
            >
              <SlidersHorizontal className="size-4" />
              Filters
            </Button>
            <p className="text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">{total}</span>{' '}
              product{total === 1 ? '' : 's'} found
            </p>
            {search.trim() ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                Search: &ldquo;{search.trim()}&rdquo;
                <button
                  type="button"
                  onClick={() => {
                    setSearch('')
                    setPage(1)
                  }}
                  aria-label={t('shopExtra.clearSearch')}
                  className="rounded-full p-0.5 transition-colors hover:bg-primary/20"
                >
                  <X className="size-3.5" />
                </button>
              </span>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {hasActiveFilters ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="text-muted-foreground"
              >
                Clear filters
              </Button>
            ) : null}
            <select
              value={sort}
              onChange={(event) => {
                setSort(event.target.value as SortOption)
                setPage(1)
              }}
              aria-label={t('shopExtra.sortAria')}
              className="h-9 rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <option value="newest">{t('shopExtra.newestFirst')}</option>
              <option value="name">{t('shopExtra.nameAZ')}</option>
              <option value="price_asc">{t('shopExtra.priceLowHigh')}</option>
              <option value="price_desc">{t('shopExtra.priceHighLow')}</option>
            </select>
          </div>
        </div>

        {mobileFiltersOpen ? (
          <div className="mt-4 rounded-xl border bg-card p-5 lg:hidden">
            {filtersPanel}
          </div>
        ) : null}

        {loading && products.length === 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-96 animate-pulse rounded-xl bg-muted"
              />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed p-10 text-center">
            <p className="text-base font-medium text-foreground">
              {t('shopExtra.noMatch')}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Try widening the price range or clearing some filters.
            </p>
            <Button
              type="button"
              variant="outline"
              className="mt-4"
              onClick={clearFilters}
            >
              Clear all filters
            </Button>
          </div>
        ) : (
          <div
            className={cn(
              'mt-6 transition-opacity',
              loading && 'pointer-events-none opacity-60',
            )}
            aria-busy={loading}
          >
            <AllFoods products={products} />
          </div>
        )}

        {products.length > 0 && totalPages > 1 ? (
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t pt-5">
            <p className="text-sm text-muted-foreground">
              {t('shopExtra.showing', { count: total })}
            </p>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page <= 1 || loading}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
              >
                <ChevronLeft className="size-4" />
                Previous
              </Button>
              <span className="px-2 text-sm text-muted-foreground">
                Page {page} of {totalPages}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={page >= totalPages || loading}
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
              >
                Next
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}
