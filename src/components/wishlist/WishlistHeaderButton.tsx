'use client'

import { Link } from '@/i18n/navigation'
import { useEffect, useState } from 'react'
import { Heart } from 'lucide-react'

import { Button } from '@/components/ui/button'

const STORAGE_KEY = 'sobjibazar.wishlist'

const readWishlistCount = () => {
  try {
    const stored = JSON.parse(
      window.localStorage.getItem(STORAGE_KEY) ?? '[]',
    ) as unknown

    if (!Array.isArray(stored)) return 0

    return new Set(
      stored.filter((id): id is string => typeof id === 'string'),
    ).size
  } catch {
    return 0
  }
}

export default function WishlistHeaderButton() {
  const [count, setCount] = useState(0)

  useEffect(() => {
    const update = () => setCount(readWishlistCount())

    update()
    window.addEventListener('sobjibazar-wishlist-updated', update)
    window.addEventListener('storage', update)

    return () => {
      window.removeEventListener('sobjibazar-wishlist-updated', update)
      window.removeEventListener('storage', update)
    }
  }, [])

  return (
    <Button
      asChild
      variant="ghost"
      size="icon"
      className="relative hidden sm:inline-flex"
      aria-label={`Wishlist${count > 0 ? `, ${count} items` : ''}`}
    >
      <Link href="/wishlist">
        <Heart />
        {count > 0 ? (
          <span className="absolute -top-1 -right-1 flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
            {count > 99 ? '99+' : count}
          </span>
        ) : null}
      </Link>
    </Button>
  )
}
