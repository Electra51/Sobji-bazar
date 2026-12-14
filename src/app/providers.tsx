'use client'

import { Toaster } from 'react-hot-toast'

import { AuthProvider } from '@/lib/auth'
import { CartProvider } from '@/lib/cart'

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <CartProvider>
        {children}
        <Toaster position="top-center" />
      </CartProvider>
    </AuthProvider>
  )
}
