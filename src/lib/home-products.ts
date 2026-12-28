import { api, safeApi } from '@/lib/api'
import type { Category, Paginated, Product } from '@/types/api'

const activeVariants = (product: Product) =>
  product.variants.filter((variant) => variant.isActive)

/** Highest effective discount % across active variants. */
export const getProductDiscountPercent = (product: Product) => {
  let best = 0

  for (const variant of activeVariants(product)) {
    const effective = variant.effectivePrice ?? variant.price
    const comparePrice =
      variant.mrp != null && variant.mrp > variant.price
        ? variant.mrp
        : variant.price

    if (comparePrice > effective) {
      best = Math.max(
        best,
        Math.round(((comparePrice - effective) / comparePrice) * 100),
      )
    }
  }

  return best
}

export const productHasStock = (product: Product) =>
  activeVariants(product).some((variant) => variant.stock > 0)

const byDealPriority = (first: Product, second: Product) =>
  getProductDiscountPercent(second) - getProductDiscountPercent(first) ||
  (second.averageRating ?? 0) - (first.averageRating ?? 0) ||
  (second.reviewCount ?? 0) - (first.reviewCount ?? 0)

const beverageDealSlugs = ['beverages', 'ice-cream'] as const
const beverageDealPattern = /beverage|drink|juice|ice[\s-]?cream|dessert/i
const BEVERAGE_DEAL_MIN_DISCOUNT = 9

const isBeverageDealCategory = (category: Category) =>
  (beverageDealSlugs as readonly string[]).includes(category.slug) ||
  beverageDealPattern.test(category.name)

const flattenCategories = (list: Category[]): Category[] =>
  list.flatMap((category) => [
    category,
    ...(category.children ? flattenCategories(category.children) : []),
  ])

const fetchCategoryTree = async () =>
  flattenCategories(
    (await safeApi(() => api.get<Category[]>('/api/v1/category?tree=true'))) ??
      [],
  )

const collectCategoryIds = (flatCategories: Category[], roots: Category[]) => {
  const ids = new Set(roots.map((root) => root.id))
  let grew = true

  while (grew) {
    grew = false
    for (const category of flatCategories) {
      if (
        category.parentId &&
        ids.has(category.parentId) &&
        !ids.has(category.id)
      ) {
        ids.add(category.id)
        grew = true
      }
    }
  }

  return [...ids]
}

/**
 * Deal Of The Week: highest real-discount products (MRP + active weekly
 * discount) across all categories except the Beverages Tuesday Night Deal
 * categories, in stock only. Prefers products with at least 10% discount when
 * enough are available.
 */
export const fetchDealOfWeekProducts = async (limit = 7) => {
  const [data, flatCategories] = await Promise.all([
    safeApi(() =>
      api.get<Paginated<Product>>(
        '/api/v1/product?onSale=true&limit=100&sort=newest',
      ),
    ),
    fetchCategoryTree(),
  ])

  const excludedCategoryIds = new Set(
    collectCategoryIds(
      flatCategories,
      flatCategories.filter(isBeverageDealCategory),
    ),
  )

  const discounted = (data?.items ?? []).filter(
    (product) =>
      !excludedCategoryIds.has(product.category.id) &&
      productHasStock(product) &&
      getProductDiscountPercent(product) > 0,
  )

  const strongDeals = discounted.filter(
    (product) => getProductDiscountPercent(product) >= 10,
  )

  const pool = strongDeals.length >= 3 ? strongDeals : discounted

  return pool.sort(byDealPriority).slice(0, limit)
}

/**
 * Daily Grocery Tuesday Night Deal: Beverages, soft drinks, juices, ice cream
 * and desserts (including subcategories), in stock only, with an effective
 * discount (MRP or weekly offer) of at least 9%.
 */
export const fetchDailyGroceryDeals = async (limit = 12) => {
  const flatCategories = await fetchCategoryTree()
  const dealRoots = flatCategories.filter(isBeverageDealCategory)
  const categoryIds = collectCategoryIds(flatCategories, dealRoots)
  const categorySlugs = dealRoots.length
    ? [...new Set(dealRoots.map((category) => category.slug))]
    : ['beverages']

  if (categoryIds.length === 0) {
    return { items: [], categorySlugs }
  }

  const data = await safeApi(() =>
    api.get<Paginated<Product>>(
      `/api/v1/product?categoryIds=${categoryIds.join(',')}&onSale=true&limit=100&sort=newest`,
    ),
  )

  const items = (data?.items ?? [])
    .filter(
      (product) =>
        productHasStock(product) &&
        getProductDiscountPercent(product) >= BEVERAGE_DEAL_MIN_DISCOUNT,
    )
    .sort(byDealPriority)
    .slice(0, limit)

  return { items, categorySlugs }
}
