'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { api } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import type { SellerApplication } from '@/types/api'

export default function AccountPage() {
  const router = useRouter()
  const { user, loading, logout } = useAuth()
  const [applicationChecked, setApplicationChecked] = useState(false)

  useEffect(() => {
    if (loading || !user || user.role !== 'CUSTOMER' || user.seller) return

    let active = true

    api
      .get<SellerApplication | null>('/api/v1/seller/application')
      .then((application) => {
        if (!active) return

        if (application?.status === 'PENDING') {
          router.replace('/become-seller')
          return
        }

        setApplicationChecked(true)
      })
      .catch(() => {
        if (active) setApplicationChecked(true)
      })

    return () => {
      active = false
    }
  }, [loading, user, router])

  const checkingPendingApplication = Boolean(
    user && user.role === 'CUSTOMER' && !user.seller && !applicationChecked,
  )

  if (loading || checkingPendingApplication) {
    return (
      <section className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-8 w-40 animate-pulse rounded bg-muted" />
        <div className="mt-6 h-56 animate-pulse rounded-xl bg-muted" />
      </section>
    )
  }

  if (!user) {
    return (
      <section className="mx-auto w-full max-w-md px-4 py-16 sm:px-6 lg:px-8">
        <Card className="p-6 text-center">
          <h1 className="text-xl font-semibold">Sign in required</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Please sign in to view your account details.
          </p>
          <div className="mt-5 flex justify-center gap-2">
            <Button asChild>
              <Link href="/login">Sign in</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/register">Create account</Link>
            </Button>
          </div>
        </Card>
      </section>
    )
  }

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-semibold">My account</h1>

      <Card className="mt-6">
        <CardContent className="space-y-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium uppercase text-muted-foreground">
                Name
              </p>
              <p className="mt-1 font-medium">{user.name}</p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase text-muted-foreground">
                Email
              </p>
              <p className="mt-1 flex flex-wrap items-center gap-2 font-medium">
                {user.email}
                <span
                  className={
                    user.emailVerified
                      ? 'rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary'
                      : 'rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground'
                  }
                >
                  {user.emailVerified ? 'Verified' : 'Not verified'}
                </span>
              </p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase text-muted-foreground">
                Account type
              </p>
              <p className="mt-1 font-medium capitalize">
                {user.role.toLowerCase()}
              </p>
            </div>

            {user.seller ? (
              <div>
                <p className="text-xs font-medium uppercase text-muted-foreground">
                  Store
                </p>
                <p className="mt-1 font-medium">{user.seller.name}</p>
              </div>
            ) : null}
          </div>

          {user.role === 'SELLER' || user.role === 'ADMIN' ? (
            <Button asChild>
              <Link href={user.role === 'ADMIN' ? '/admin' : '/seller'}>
                {user.role === 'ADMIN'
                  ? 'Admin dashboard'
                  : 'Seller dashboard'}
              </Link>
            </Button>
          ) : null}

          <div className="grid gap-2 sm:grid-cols-3">
            <Button asChild variant="outline">
              <Link href="/account/orders">My orders</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/account/addresses">Addresses</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/cart">Cart</Link>
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t pt-5">
            {user.role === 'CUSTOMER' && !user.seller ? (
              <Button asChild variant="outline">
                <Link href="/become-seller">Become a seller</Link>
              </Button>
            ) : null}
            <Button variant="outline" onClick={() => void logout()}>
              Log out
            </Button>
            <Button asChild variant="ghost">
              <Link href="/">Continue shopping</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </section>
  )
}
