'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import toast from 'react-hot-toast'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ApiError, formatPrice } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { useCart } from '@/lib/cart'

export default function CartPage() {
  const { user, loading: authLoading } = useAuth()
  const {
    cart,
    loading,
    updateItem,
    removeItem,
    clearCart,
  } = useCart()

  const [pendingItemId, setPendingItemId] = useState<string | null>(null)

  const changeQuantity = async (itemId: string, quantity: number) => {
    if (quantity < 1) return

    setPendingItemId(itemId)

    try {
      await updateItem(itemId, quantity)
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : 'Could not update the cart item.',
      )
    } finally {
      setPendingItemId(null)
    }
  }

  const handleRemove = async (itemId: string) => {
    setPendingItemId(itemId)

    try {
      await removeItem(itemId)
      toast.success('Item removed from cart')
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : 'Could not remove the cart item.',
      )
    } finally {
      setPendingItemId(null)
    }
  }

  const handleClear = async () => {
    if (!window.confirm('Clear all items from your cart?')) return

    try {
      await clearCart()
      toast.success('Cart cleared')
    } catch (error) {
      toast.error(
        error instanceof ApiError ? error.message : 'Could not clear the cart.',
      )
    }
  }

  if (authLoading || (user && loading)) {
    return (
      <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-8 w-40 animate-pulse rounded bg-muted" />
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
          <div className="h-72 animate-pulse rounded-xl bg-muted" />
          <div className="h-64 animate-pulse rounded-xl bg-muted" />
        </div>
      </section>
    )
  }

  if (!user) {
    return (
      <section className="mx-auto w-full max-w-md px-4 py-16 sm:px-6 lg:px-8">
        <Card className="p-6 text-center">
          <h1 className="text-xl font-semibold">Sign in to view your cart</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Your cart is saved to your account so you can continue on any
            device.
          </p>
          <div className="mt-5 flex justify-center gap-2">
            <Button asChild>
              <Link href="/login?redirect=/cart">Sign in</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/">Continue shopping</Link>
            </Button>
          </div>
        </Card>
      </section>
    )
  }

  if (!cart || cart.items.length === 0) {
    return (
      <section className="mx-auto w-full max-w-md px-4 py-16 sm:px-6 lg:px-8">
        <Card className="p-6 text-center">
          <h1 className="text-xl font-semibold">Your cart is empty</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Browse fresh products from local sellers and add something you
            like.
          </p>
          <Button asChild className="mt-5">
            <Link href="/">Start shopping</Link>
          </Button>
        </Card>
      </section>
    )
  }

  const canCheckout =
    cart.items.every((item) => item.available && item.quantity <= item.stock) &&
    cart.groups.every(
      (group) => group.subtotal >= group.seller.minOrderAmount,
    )

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Your cart</h1>
        <Button variant="ghost" size="sm" onClick={handleClear}>
          Clear cart
        </Button>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        <div className="space-y-4">
          {cart.groups.map((group) => (
            <Card key={group.seller.id} className="gap-0 overflow-hidden py-0">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3">
                <p className="font-medium">{group.seller.name}</p>
                <p className="text-sm text-muted-foreground">
                  Subtotal: {formatPrice(group.subtotal)}
                </p>
              </div>

              {group.subtotal < group.seller.minOrderAmount ? (
                <p className="bg-amber-50 px-4 py-2 text-xs text-amber-800">
                  Minimum order for this store is{' '}
                  {formatPrice(group.seller.minOrderAmount)}.
                </p>
              ) : null}

              {group.items.map((item) => {
                const unavailable = !item.available
                const overStock = item.quantity > item.stock

                return (
                  <div
                    key={item.id}
                    className="flex gap-4 border-b px-4 py-4 last:border-b-0"
                  >
                    {item.product.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        className="size-20 shrink-0 rounded-md object-cover"
                      />
                    ) : (
                      <div className="size-20 shrink-0 rounded-md bg-muted" />
                    )}

                    <div className="min-w-0 flex-1 space-y-1">
                      <Link
                        href={`/product/${item.product.slug}`}
                        className="font-medium hover:text-primary"
                      >
                        {item.product.name}
                      </Link>
                      <p className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
                        <span>
                          {item.variant.label ?? item.variant.unit}
                        </span>
                        <span>·</span>
                        {(item.discountAmount ?? 0) > 0 &&
                        item.originalUnitPrice != null ? (
                          <>
                            <span className="line-through">
                              {formatPrice(item.originalUnitPrice)}
                            </span>
                            <span className="font-medium text-red-600">
                              {formatPrice(item.unitPrice)}
                            </span>
                            <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                              Weekly Discount
                            </span>
                          </>
                        ) : (
                          <span>{formatPrice(item.unitPrice)}</span>
                        )}
                      </p>

                      {unavailable ? (
                        <p className="text-xs text-destructive">
                          Currently unavailable
                        </p>
                      ) : overStock ? (
                        <p className="text-xs text-destructive">
                          Only {item.stock} in stock
                        </p>
                      ) : null}

                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <div className="flex items-center rounded-full border">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-7 rounded-full"
                            disabled={
                              pendingItemId === item.id || item.quantity <= 1
                            }
                            onClick={() =>
                              void changeQuantity(item.id, item.quantity - 1)
                            }
                            aria-label="Decrease quantity"
                          >
                            <Minus className="size-3" />
                          </Button>
                          <span className="w-8 text-center text-sm">
                            {item.quantity}
                          </span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-7 rounded-full"
                            disabled={
                              pendingItemId === item.id ||
                              item.quantity >= item.stock
                            }
                            onClick={() =>
                              void changeQuantity(item.id, item.quantity + 1)
                            }
                            aria-label="Increase quantity"
                          >
                            <Plus className="size-3" />
                          </Button>
                        </div>

                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive"
                          disabled={pendingItemId === item.id}
                          onClick={() => void handleRemove(item.id)}
                        >
                          Remove
                        </Button>
                      </div>
                    </div>

                    <p className="font-semibold">
                      {formatPrice(item.lineTotal)}
                    </p>
                  </div>
                )
              })}
            </Card>
          ))}
        </div>

        <div>
          <Card className="sticky top-24 p-5">
            <h2 className="text-lg font-semibold">Order summary</h2>

            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd>{formatPrice(cart.summary.subtotal)}</dd>
              </div>
              {(cart.summary.discountTotal ?? 0) > 0 ? (
                <div className="flex justify-between text-emerald-700">
                  <dt>Weekly discount savings</dt>
                  <dd>
                    −{formatPrice(cart.summary.discountTotal ?? 0)}
                  </dd>
                </div>
              ) : null}
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Delivery</dt>
                <dd>
                  {cart.summary.deliveryFee === 0
                    ? 'Free'
                    : formatPrice(cart.summary.deliveryFee)}
                </dd>
              </div>
              <div className="flex justify-between border-t pt-2 text-base font-semibold">
                <dt>Total</dt>
                <dd>{formatPrice(cart.summary.total)}</dd>
              </div>
            </dl>

            {canCheckout ? (
              <Button asChild className="mt-5 w-full">
                <Link href="/checkout">Proceed to checkout</Link>
              </Button>
            ) : (
              <>
                <Button className="mt-5 w-full" disabled>
                  Proceed to checkout
                </Button>
                <p className="mt-2 text-xs text-muted-foreground">
                  Fix unavailable items or minimum order amounts to continue.
                </p>
              </>
            )}
          </Card>
        </div>
      </div>
    </section>
  )
}
