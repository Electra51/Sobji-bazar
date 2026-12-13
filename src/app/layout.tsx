import type { Metadata } from 'next'
import { Inter } from 'next/font/google'

import './globals.css'
import Footer from '@/components/layout/Footer'
import Header from '@/components/layout/Header'
import HeaderTwo from '@/components/layout/HeaderTwo'
import Providers from './providers'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'Sobji Bazar — Fresh Groceries',
    template: '%s | Sobji Bazar',
  },
  description:
    'Fresh fruits, vegetables and everyday groceries delivered to your door.',
  icons: {
    icon: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/manifest.json',
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <Providers>
          <div className="flex min-h-screen flex-col">
            <Header />
            <HeaderTwo />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  )
}
