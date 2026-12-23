'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { Heart, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'

import AllFoods from '@/components/foods/AllFoods'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ApiError, api } from '@/lib/api'
import type { Paginated, Product } from '@/types/api'

const STORAGE_KEY = 'sobjibazar.wishlist'

export default function WishlistContent() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [hasSavedIds, setHasSavedIds] = useState(false)

  const loadWishlist = useCallback(async () => {
    let ids: string[] = []

    try {
      const stored = JSON.parse(
        window.localStorage.getItem(STORAGE_KEY) ?? '[]',
      ) as unknown

      if (Array.isArray(stored)) {
        ids = stored.filter((id): id is string => typeof id === 'string')
      }
    } catch {
      // Ignore malformed localStorage data.
    }

    if (ids.length === 0) {
      setProducts([])
      setHasSavedIds(false)
      setLoading(false)
      return
    }

    setHasSavedIds(true)
    setLoading(true)

    try {
      const data = await api.get<Paginated<Product>>(
        '/api/v1/product?limit=100&sort=newest',
      )
      const idSet = new Set(ids)
      setProducts(data.items.filter((product) => idSet.has(product.id)))
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : 'Could not load your wishlist.',
      )
      setProducts([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadWishlist()
  }, [loadWishlist])

  useEffect(() => {
    const handler = () => void loadWishlist()
    window.addEventListener('sobjibazar-wishlist-updated', handler)
    window.addEventListener('storage', handler)
    return () => {
      window.removeEventListener('sobjibazar-wishlist-updated', handler)
      window.removeEventListener('storage', handler)
    }
  }, [loadWishlist])

  const clearWishlist = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, '[]')
    } catch {
      // Ignore storage access errors.
    }

    window.dispatchEvent(new Event('sobjibazar-wishlist-updated'))
    toast.success('Wishlist cleared')
  }

  return (
    <section className="mx-auto w-full max-w-360 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            My Wishlist
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Products you saved for later. Add them to your cart whenever you
            are ready.
          </p>
        </div>

        {products.length > 0 ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={clearWishlist}
          >
            <Trash2 className="size-4" />
            Clear wishlist
          </Button>
        ) : null}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-96 animate-pulse rounded-xl bg-muted"
            />
          ))}
        </div>
      ) : products.length === 0 ? (
        <Card className="flex flex-col items-center justify-center p-10 text-center">
          <div className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Heart className="size-6" />
          </div>
          <h2 className="mt-4 text-lg font-semibold">
            {hasSavedIds
              ? 'Saved products are no longer available'
              : 'Your wishlist is empty'}
          </h2>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Tap the heart icon on any product card to save it here for later.
          </p>
          <Button asChild className="mt-5">
            <Link href="/shop">Browse products</Link>
          </Button>
        </Card>
      ) : (
        <AllFoods products={products} />
      )}
    </section>
  )
}
