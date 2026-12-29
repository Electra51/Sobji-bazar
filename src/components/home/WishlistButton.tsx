'use client'

import { useEffect, useState } from 'react'
import { Heart } from 'lucide-react'
import toast from 'react-hot-toast'

import { api } from '@/lib/api'
import { cn } from '@/lib/utils'

const STORAGE_KEY = 'sobjibazar.wishlist'

export default function WishlistButton({ productId }: { productId: string }) {
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    try {
      const stored = JSON.parse(
        window.localStorage.getItem(STORAGE_KEY) ?? '[]',
      ) as unknown

      if (Array.isArray(stored)) {
        setSaved(stored.includes(productId))
      }
    } catch {
      // Ignore malformed localStorage data.
    }
  }, [productId])

  const toggle = () => {
    const next = !saved
    setSaved(next)

    try {
      const stored = JSON.parse(
        window.localStorage.getItem(STORAGE_KEY) ?? '[]',
      ) as unknown
      const ids = Array.isArray(stored)
        ? stored.filter((id): id is string => typeof id === 'string')
        : []
      const updated = next
        ? [...new Set([...ids, productId])]
        : ids.filter((id) => id !== productId)

      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
    } catch {
      // Ignore storage access errors.
    }

    window.dispatchEvent(new Event('sobjibazar-wishlist-updated'))
    toast.success(next ? 'Added to wishlist' : 'Removed from wishlist')

    if (next) {
      void api
        .post<{ tracked: boolean }>(`/api/v1/product/${productId}/events`, {
          type: 'WISHLIST_ADD',
        })
        .catch(() => {
          // Wishlist tracking must never interrupt the UI.
        })
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
      aria-pressed={saved}
      className="absolute top-3 right-3 z-10 rounded-full p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-red-500"
    >
      <Heart
        className={cn('size-4', saved && 'fill-red-500 text-red-500')}
      />
    </button>
  )
}
