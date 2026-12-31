'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import toast from 'react-hot-toast'

import { api } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import type { Cart } from '@/types/api'

interface GuestCartItem {
  variantId: string
  quantity: number
}

interface CartContextValue {
  cart: Cart | null
  loading: boolean
  adding: boolean
  merging: boolean
  addItem: (variantId: string, quantity?: number) => Promise<Cart>
  updateItem: (itemId: string, quantity: number) => Promise<Cart>
  removeItem: (itemId: string) => Promise<Cart>
  clearCart: () => Promise<Cart>
  refresh: () => Promise<void>
}

const GUEST_CART_KEY = 'sobjibazar.guestCart'

const readGuestCart = (): GuestCartItem[] => {
  try {
    const stored = JSON.parse(
      window.localStorage.getItem(GUEST_CART_KEY) ?? '[]',
    ) as unknown

    if (!Array.isArray(stored)) return []

    return stored.flatMap((item) => {
      if (
        item &&
        typeof item === 'object' &&
        typeof (item as GuestCartItem).variantId === 'string' &&
        typeof (item as GuestCartItem).quantity === 'number'
      ) {
        const quantity = Math.floor((item as GuestCartItem).quantity)

        if (quantity > 0) {
          return [
            {
              variantId: (item as GuestCartItem).variantId,
              quantity: Math.min(99, quantity),
            },
          ]
        }
      }

      return []
    })
  } catch {
    return []
  }
}

const writeGuestCart = (items: GuestCartItem[]) => {
  try {
    window.localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items))
  } catch {
    // Ignore storage access errors (e.g. private browsing).
  }
}

const createEmptyCart = (): Cart => ({
  id: 'guest-cart',
  items: [],
  groups: [],
  summary: {
    itemCount: 0,
    lineCount: 0,
    subtotal: 0,
    discountTotal: 0,
    deliveryFee: 0,
    total: 0,
  },
})

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth()

  const [cart, setCart] = useState<Cart | null>(null)
  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState(false)
  const [merging, setMerging] = useState(false)
  const [syncedUserId, setSyncedUserId] = useState<string | null>(null)
  const mergePromiseRef = useRef<Promise<unknown> | null>(null)

  const previewGuestCart = useCallback(async (items?: GuestCartItem[]) => {
    const list = items ?? readGuestCart()

    if (list.length === 0) {
      const empty = createEmptyCart()
      setCart(empty)
      return empty
    }

    const data = await api.post<Cart>('/api/v1/cart/preview', {
      items: list,
    })
    setCart(data)
    return data
  }, [])

  const updateGuestItems = useCallback(
    async (updater: (items: GuestCartItem[]) => GuestCartItem[]) => {
      const next = updater(readGuestCart())
      writeGuestCart(next)
      return previewGuestCart(next)
    },
    [previewGuestCart],
  )

  const refresh = useCallback(async () => {
    if (!user) {
      setLoading(true)

      try {
        await previewGuestCart()
      } catch {
        setCart(createEmptyCart())
      } finally {
        setLoading(false)
      }

      return
    }

    if (user.role !== 'CUSTOMER') {
      setCart(null)
      setLoading(false)
      return
    }

    setLoading(true)

    try {
      setCart(await api.get<Cart>('/api/v1/cart'))
    } catch {
      setCart(null)
    } finally {
      setSyncedUserId(user.id)
      setLoading(false)
    }
  }, [user, previewGuestCart])

  useEffect(() => {
    if (authLoading) return

    let active = true

    const sync = async () => {
      if (!user) {
        setSyncedUserId(null)
        await refresh()
        return
      }

      if (user.role !== 'CUSTOMER') {
        setCart(null)
        setLoading(false)
        return
      }

      const guestItems = readGuestCart()

      if (guestItems.length > 0) {
        if (active) setMerging(true)

        try {
          if (!mergePromiseRef.current) {
            mergePromiseRef.current = api
              .post<Cart>('/api/v1/cart/merge', { items: guestItems })
              .then(() => {
                writeGuestCart([])
                toast.success('Your cart was saved to your account')
              })
              .finally(() => {
                mergePromiseRef.current = null
              })
          }

          await mergePromiseRef.current
        } catch {
          // Keep the guest cart in localStorage if merging fails.
        } finally {
          if (active) setMerging(false)
        }
      }

      if (active) await refresh()
    }

    void sync()

    return () => {
      active = false
    }
  }, [authLoading, user, refresh])

  useEffect(() => {
    if (user || authLoading) return

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== GUEST_CART_KEY) return

      void previewGuestCart().catch(() => {
        // Ignore transient preview failures.
      })
    }

    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [user, authLoading, previewGuestCart])

  const addItem = useCallback(
    async (variantId: string, quantity = 1) => {
      setAdding(true)

      try {
        if (!user) {
          return await updateGuestItems((items) => {
            const existing = items.find((item) => item.variantId === variantId)

            if (existing) {
              return items.map((item) =>
                item.variantId === variantId
                  ? {
                      ...item,
                      quantity: Math.min(99, item.quantity + quantity),
                    }
                  : item,
              )
            }

            return [
              ...items,
              { variantId, quantity: Math.min(99, quantity) },
            ]
          })
        }

        const nextCart = await api.post<Cart>('/api/v1/cart/items', {
          variantId,
          quantity,
        })
        setCart(nextCart)
        return nextCart
      } finally {
        setAdding(false)
      }
    },
    [user, updateGuestItems],
  )

  const updateItem = useCallback(
    async (itemId: string, quantity: number) => {
      if (!user) {
        return updateGuestItems((items) =>
          items.map((item) =>
            item.variantId === itemId
              ? { ...item, quantity: Math.min(99, Math.max(1, quantity)) }
              : item,
          ),
        )
      }

      const nextCart = await api.patch<Cart>(
        `/api/v1/cart/items/${itemId}`,
        { quantity },
      )
      setCart(nextCart)
      return nextCart
    },
    [user, updateGuestItems],
  )

  const removeItem = useCallback(
    async (itemId: string) => {
      if (!user) {
        return updateGuestItems((items) =>
          items.filter((item) => item.variantId !== itemId),
        )
      }

      const nextCart = await api.delete<Cart>(`/api/v1/cart/items/${itemId}`)
      setCart(nextCart)
      return nextCart
    },
    [user, updateGuestItems],
  )

  const clearCart = useCallback(async () => {
    if (!user) {
      return updateGuestItems(() => [])
    }

    const nextCart = await api.delete<Cart>('/api/v1/cart')
    setCart(nextCart)
    return nextCart
  }, [user, updateGuestItems])

  const initialSyncPending = Boolean(
    user && user.role === 'CUSTOMER' && syncedUserId !== user.id,
  )

  const value = useMemo(
    () => ({
      cart,
      loading,
      adding,
      merging: merging || initialSyncPending,
      addItem,
      updateItem,
      removeItem,
      clearCart,
      refresh,
    }),
    [
      cart,
      loading,
      adding,
      merging,
      initialSyncPending,
      addItem,
      updateItem,
      removeItem,
      clearCart,
      refresh,
    ],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)

  if (!context) {
    throw new Error('useCart must be used inside a CartProvider')
  }

  return context
}
