'use client'

import { Link } from '@/i18n/navigation'
import { ShoppingCart } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { useCart } from '@/lib/cart'

export default function CartButton() {
  const { cart } = useCart()
  const count = cart?.summary.itemCount ?? 0

  return (
    <Button
      asChild
      variant="ghost"
      size="icon"
      className="relative"
      aria-label={`Cart${count > 0 ? `, ${count} items` : ''}`}
    >
      <Link href="/cart">
        <ShoppingCart />
        {count > 0 ? (
          <span className="absolute -top-1 -right-1 flex min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
            {count > 99 ? '99+' : count}
          </span>
        ) : null}
      </Link>
    </Button>
  )
}
