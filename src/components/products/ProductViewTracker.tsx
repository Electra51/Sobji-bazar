'use client'

import { useEffect } from 'react'

import { api } from '@/lib/api'

/** Tracks one product page view per browser session for trending products. */
export default function ProductViewTracker({ productId }: { productId: string }) {
  useEffect(() => {
    if (!productId) return

    const storageKey = `pachmisheli.viewed.${productId}`

    try {
      if (window.sessionStorage.getItem(storageKey)) return
      window.sessionStorage.setItem(storageKey, '1')
    } catch {
      // Continue tracking even when session storage is unavailable.
    }

    void api
      .post<{ tracked: boolean }>(`/api/v1/product/${productId}/events`, {
        type: 'VIEW',
      })
      .catch(() => {
        // View tracking must never interrupt browsing.
      })
  }, [productId])

  return null
}
