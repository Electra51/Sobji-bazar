'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'

import { api } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import type { Cart } from '@/types/api'

interface CartContextValue {
  cart: Cart | null
  loading: boolean
  adding: boolean
  addItem: (variantId: string, quantity?: number) => Promise<Cart>
  updateItem: (itemId: string, quantity: number) => Promise<Cart>
  removeItem: (itemId: string) => Promise<Cart>
  clearCart: () => Promise<Cart>
  refresh: () => Promise<void>
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth()

  const [cart, setCart] = useState<Cart | null>(null)
  const [loading, setLoading] = useState(false)
  const [adding, setAdding] = useState(false)

  const refresh = useCallback(async () => {
    if (!user || user.role === 'ADMIN') {
      setCart(null)
      return
    }

    setLoading(true)

    try {
      setCart(await api.get<Cart>('/api/v1/cart'))
    } catch {
      setCart(null)
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    if (!authLoading) {
      void refresh()
    }
  }, [authLoading, refresh])

  const addItem = useCallback(async (variantId: string, quantity = 1) => {
    setAdding(true)

    try {
      const nextCart = await api.post<Cart>('/api/v1/cart/items', {
        variantId,
        quantity,
      })
      setCart(nextCart)
      return nextCart
    } finally {
      setAdding(false)
    }
  }, [])

  const updateItem = useCallback(async (itemId: string, quantity: number) => {
    const nextCart = await api.patch<Cart>(
      `/api/v1/cart/items/${itemId}`,
      { quantity },
    )
    setCart(nextCart)
    return nextCart
  }, [])

  const removeItem = useCallback(async (itemId: string) => {
    const nextCart = await api.delete<Cart>(`/api/v1/cart/items/${itemId}`)
    setCart(nextCart)
    return nextCart
  }, [])

  const clearCart = useCallback(async () => {
    const nextCart = await api.delete<Cart>('/api/v1/cart')
    setCart(nextCart)
    return nextCart
  }, [])

  const value = useMemo(
    () => ({
      cart,
      loading,
      adding,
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
