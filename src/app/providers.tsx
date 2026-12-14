'use client'

import { Toaster } from 'react-hot-toast'

import { AuthProvider } from '@/lib/auth'

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      {children}
      <Toaster position="top-center" />
    </AuthProvider>
  )
}
