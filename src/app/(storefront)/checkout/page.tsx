'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import AddressForm from '@/components/address/AddressForm'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { ApiError, api, formatPrice } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { useCart } from '@/lib/cart'
import { cn } from '@/lib/utils'
import type {
  Address,
  AddressInput,
  DeliverySlot,
  Order,
} from '@/types/api'

const toDateInputValue = (date: Date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export default function CheckoutPage() {
  const router = useRouter()
  const { user, loading: authLoading } = useAuth()
  const {
    cart,
    loading: cartLoading,
    merging,
    refresh,
  } = useCart()

  const [addresses, setAddresses] = useState<Address[]>([])
  const [selectedAddressId, setSelectedAddressId] = useState('')
  const [addressLoading, setAddressLoading] = useState(false)
  const [showAddressForm, setShowAddressForm] = useState(false)

  const [date, setDate] = useState('')
  const [minDate, setMinDate] = useState('')
  const [slots, setSlots] = useState<DeliverySlot[]>([])
  const [slotsLoading, setSlotsLoading] = useState(false)
  const [selectedSlotId, setSelectedSlotId] = useState('')

  const [note, setNote] = useState('')
  const [placing, setPlacing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadAddresses = useCallback(async () => {
    setAddressLoading(true)

    try {
      const data = await api.get<Address[]>('/api/v1/address')
      setAddresses(data)
      setSelectedAddressId(
        (current) =>
          current ||
          data.find((address) => address.isDefault)?.id ||
          data[0]?.id ||
          '',
      )

      if (data.length === 0) {
        setShowAddressForm(true)
      }
    } catch (loadError) {
      toast.error(
        loadError instanceof ApiError
          ? loadError.message
          : 'Could not load your addresses.',
      )
    } finally {
      setAddressLoading(false)
    }
  }, [])

  useEffect(() => {
    const today = toDateInputValue(new Date())
    setDate((current) => current || today)
    setMinDate(today)
  }, [])

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/login?redirect=/checkout')
    }
  }, [authLoading, user, router])

  useEffect(() => {
    if (user && user.role !== 'ADMIN') {
      void loadAddresses()
    }
  }, [user, loadAddresses])

  useEffect(() => {
    if (!user || !date) return

    let active = true
    setSlotsLoading(true)

    api
      .get<DeliverySlot[]>(
        `/api/v1/delivery-slot?date=${encodeURIComponent(date)}`,
      )
      .then((data) => {
        if (!active) return

        setSlots(data)
        setSelectedSlotId((current) => {
          if (current) {
            const match = data.find((slot) => slot.id === current)
            if (match) {
              const full =
                match.remaining !== null && match.remaining <= 0
              if (!full) return current
            }
          }

          const firstAvailable = data.find(
            (slot) => slot.remaining === null || slot.remaining > 0,
          )

          return firstAvailable?.id ?? ''
        })
      })
      .catch(() => {
        if (active) {
          setSlots([])
          setSelectedSlotId('')
        }
      })
      .finally(() => {
        if (active) {
          setSlotsLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [user, date])

  const handleCreateAddress = async (payload: AddressInput) => {
    const created = await api.post<Address>('/api/v1/address', payload)

    setAddresses((current) => [
      created,
      ...current.map((address) =>
        created.isDefault ? { ...address, isDefault: false } : address,
      ),
    ])
    setSelectedAddressId(created.id)
    setShowAddressForm(false)
    toast.success('Address added')
  }

  const placeOrder = async () => {
    setError(null)

    if (!selectedAddressId) {
      setError('Please select a delivery address.')
      return
    }

    setPlacing(true)

    try {
      const payload: Record<string, unknown> = {
        addressId: selectedAddressId,
        paymentMethod: 'COD',
      }

      if (note.trim()) {
        payload.note = note.trim()
      }

      if (selectedSlotId) {
        payload.deliverySlotId = selectedSlotId
        payload.deliveryDate = date
      }

      const order = await api.post<Order>('/api/v1/order', payload)
      await refresh()
      toast.success('Order placed successfully')
      router.push(`/account/orders/${order.id}?placed=1`)
    } catch (orderError) {
      setError(
        orderError instanceof ApiError
          ? orderError.message
          : 'Could not place the order. Please try again.',
      )
    } finally {
      setPlacing(false)
    }
  }

  if (authLoading || merging || cartLoading) {
    return (
      <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-8 w-40 animate-pulse rounded bg-muted" />
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="h-80 animate-pulse rounded-xl bg-muted" />
          <div className="h-72 animate-pulse rounded-xl bg-muted" />
        </div>
      </section>
    )
  }

  if (!user) {
    return (
      <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-md rounded-xl border p-6 text-center">
          <div className="mx-auto size-7 animate-spin rounded-full border-2 border-muted border-t-primary" />
          <p className="mt-4 text-sm text-muted-foreground">
            Redirecting to sign in…
          </p>
        </div>
      </section>
    )
  }

  if (user.role === 'ADMIN') {
    return (
      <section className="mx-auto w-full max-w-md px-4 py-16 sm:px-6 lg:px-8">
        <Card className="p-6 text-center">
          <h1 className="text-xl font-semibold">Admin account</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Admin accounts cannot place customer orders.
          </p>
          <Button asChild className="mt-5">
            <Link href="/">Continue browsing</Link>
          </Button>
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
            Add some products before checking out.
          </p>
          <Button asChild className="mt-5">
            <Link href="/">Start shopping</Link>
          </Button>
        </Card>
      </section>
    )
  }

  const minOrderMet = cart.groups.every(
    (group) => group.subtotal >= group.seller.minOrderAmount,
  )
  const allAvailable = cart.items.every(
    (item) => item.available && item.quantity <= item.stock,
  )
  const canPlace =
    Boolean(selectedAddressId) && minOrderMet && allAvailable && !placing

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-semibold">Checkout</h1>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
        <div className="space-y-6">
          <Card className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold">Delivery address</h2>
              {!showAddressForm ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAddressForm(true)}
                >
                  Add address
                </Button>
              ) : null}
            </div>

            {addressLoading ? (
              <div className="mt-4 h-24 animate-pulse rounded-lg bg-muted" />
            ) : (
              <>
                {addresses.length > 0 ? (
                  <div className="mt-4 space-y-3">
                    {addresses.map((address) => (
                      <label
                        key={address.id}
                        className={cn(
                          'flex cursor-pointer gap-3 rounded-lg border p-4 transition-colors',
                          selectedAddressId === address.id &&
                            'border-primary bg-primary/5',
                        )}
                      >
                        <input
                          type="radio"
                          name="address"
                          className="mt-1"
                          checked={selectedAddressId === address.id}
                          onChange={() => setSelectedAddressId(address.id)}
                        />
                        <span className="text-sm">
                          <span className="flex flex-wrap items-center gap-2 font-medium">
                            {address.label ?? address.fullName}
                            {address.isDefault ? (
                              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                                Default
                              </span>
                            ) : null}
                          </span>
                          <span className="mt-1 block text-muted-foreground">
                            {address.fullName} · {address.phone}
                          </span>
                          <span className="block text-muted-foreground">
                            {[
                              address.addressLine1,
                              address.addressLine2,
                              address.city,
                              address.state,
                              address.postalCode,
                            ]
                              .filter(Boolean)
                              .join(', ')}
                          </span>
                        </span>
                      </label>
                    ))}
                  </div>
                ) : !showAddressForm ? (
                  <p className="mt-3 text-sm text-muted-foreground">
                    No saved addresses yet.
                  </p>
                ) : null}

                {showAddressForm ? (
                  <div className="mt-4 border-t pt-4">
                    <AddressForm
                      onSubmit={handleCreateAddress}
                      onCancel={
                        addresses.length > 0
                          ? () => setShowAddressForm(false)
                          : undefined
                      }
                      submitLabel="Add address"
                    />
                  </div>
                ) : null}
              </>
            )}
          </Card>

          <Card className="p-5">
            <h2 className="text-lg font-semibold">Delivery slot</h2>

            <div className="mt-4 grid gap-4 sm:grid-cols-[200px_1fr] sm:items-end">
              <div className="space-y-2">
                <Label htmlFor="delivery-date">Delivery date</Label>
                <Input
                  id="delivery-date"
                  type="date"
                  value={date}
                  min={minDate}
                  onChange={(event) => setDate(event.target.value)}
                />
              </div>
              <p className="text-sm text-muted-foreground">
                Choose a convenient time window. Slots with no capacity left are
                disabled.
              </p>
            </div>

            {slotsLoading ? (
              <div className="mt-4 h-20 animate-pulse rounded-lg bg-muted" />
            ) : (
              <div className="mt-4 space-y-3">
                {slots.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No delivery slots available for this date. You can still
                    place the order without a slot.
                  </p>
                ) : (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {slots.map((slot) => {
                      const full =
                        slot.remaining !== null && slot.remaining <= 0

                      return (
                        <button
                          key={slot.id}
                          type="button"
                          disabled={full}
                          onClick={() => setSelectedSlotId(slot.id)}
                          className={cn(
                            'rounded-lg border p-3 text-left text-sm transition-colors',
                            selectedSlotId === slot.id &&
                              'border-primary bg-primary/5',
                            full && 'opacity-50',
                          )}
                        >
                          <span className="block font-medium">
                            {slot.label}
                          </span>
                          <span className="block text-xs text-muted-foreground">
                            {slot.startTime} – {slot.endTime}
                          </span>
                          <span className="block text-xs text-muted-foreground">
                            {slot.remaining === null
                              ? `${slot.capacity} slots`
                              : full
                                ? 'Fully booked'
                                : `${slot.remaining} left`}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                )}

                {slots.length > 0 ? (
                  <Button
                    type="button"
                    variant={selectedSlotId === '' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedSlotId('')}
                  >
                    No preference
                  </Button>
                ) : null}
              </div>
            )}
          </Card>

          <Card className="p-5">
            <h2 className="text-lg font-semibold">Order note</h2>
            <div className="mt-4 space-y-2">
              <Label htmlFor="order-note">Note (optional)</Label>
              <Textarea
                id="order-note"
                rows={3}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Delivery instructions, landmarks…"
              />
            </div>
          </Card>
        </div>

        <div>
          <Card className="sticky top-24 p-5">
            <h2 className="text-lg font-semibold">Order summary</h2>

            <div className="mt-4 space-y-4">
              {cart.groups.map((group) => (
                <div key={group.seller.id} className="space-y-1 text-sm">
                  <p className="font-medium">{group.seller.name}</p>
                  {group.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between gap-2 text-muted-foreground"
                    >
                      <span className="truncate">
                        {item.product.name} × {item.quantity}
                      </span>
                      <span>{formatPrice(item.lineTotal)}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>

            <dl className="mt-4 space-y-2 border-t pt-4 text-sm">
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

            <p className="mt-3 text-xs text-muted-foreground">
              Payment method: Cash on delivery
            </p>

            {!minOrderMet ? (
              <p className="mt-2 text-xs text-destructive">
                One or more stores are below their minimum order amount.
              </p>
            ) : null}

            {!allAvailable ? (
              <p className="mt-2 text-xs text-destructive">
                Some items are unavailable or exceed stock.
              </p>
            ) : null}

            <Button
              className="mt-4 w-full"
              disabled={!canPlace}
              onClick={() => void placeOrder()}
            >
              {placing ? 'Placing order…' : 'Place order'}
            </Button>

            {error ? (
              <p className="mt-2 text-sm text-destructive" role="alert">
                {error}
              </p>
            ) : null}

            <Button asChild variant="ghost" className="mt-2 w-full">
              <Link href="/cart">Back to cart</Link>
            </Button>
          </Card>
        </div>
      </div>
    </section>
  )
}
