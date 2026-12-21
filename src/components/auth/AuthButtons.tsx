'use client'

import Link from 'next/link'

import { Button } from '@/components/ui/button'
import { useAuth } from '@/lib/auth'

export default function AuthButtons() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div
        className="h-8 w-24 animate-pulse rounded-md bg-muted"
        aria-hidden
      />
    )
  }

  const hasPendingApplication =
    user?.role === 'CUSTOMER' &&
    user.sellerApplications?.[0]?.status === 'PENDING'
  const accountHref = hasPendingApplication ? '/become-seller' : '/account'

  return (
    <div className="flex items-center gap-1.5 sm:gap-2">
      {!user ? (
        <Button
          asChild
          variant="outline"
          size="sm"
          className="hidden sm:inline-flex"
        >
          <Link href="/become-seller">Become a Seller</Link>
        </Button>
      ) : null}

      {user ? (
        <Button asChild size="sm" variant="outline">
          <Link href={accountHref}>
            Hi, {user.name.split(' ')[0] || 'there'}
          </Link>
        </Button>
      ) : (
        <Button asChild size="sm">
          <Link href="/login">Sign In</Link>
        </Button>
      )}
    </div>
  )
}
