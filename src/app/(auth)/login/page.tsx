'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { type FormEvent, useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import AuthLayout from '@/components/auth/AuthLayout'
import GoogleIcon from '@/components/auth/GoogleIcon'
import PasswordInput from '@/components/auth/PasswordInput'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ApiError, api } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import type { SellerApplication } from '@/types/api'

export default function LoginPage() {
  const router = useRouter()
  const { login, googleLogin } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [redirectTo, setRedirectTo] = useState<string | null>(null)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const next = params.get('redirect')
    const oauthError = params.get('error')

    if (next && next.startsWith('/') && !next.startsWith('//')) {
      setRedirectTo(next)
    }

    if (oauthError) {
      setError(
        'Google sign-in could not be completed. Please try again or use email and password.',
      )
    }
  }, [])

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      const loggedInUser = await login(email.trim(), password)
      let destination =
        redirectTo ??
        (loggedInUser.role === 'ADMIN'
          ? '/admin'
          : loggedInUser.role === 'SELLER'
            ? '/seller'
            : '/account')

      if (!redirectTo && loggedInUser.role === 'CUSTOMER') {
        try {
          const application = await api.get<SellerApplication | null>(
            '/api/v1/seller/application',
          )

          if (application?.status === 'PENDING') {
            destination = '/become-seller'
          }
        } catch {
          // Keep the default account redirect if the check fails.
        }
      }

      toast.success('Welcome back!')
      router.push(destination)
    } catch (loginError) {
      setError(
        loginError instanceof ApiError
          ? loginError.message
          : 'Could not sign in. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const needsVerification = error?.toLowerCase().includes('verif')
  const redirectQuery = redirectTo
    ? `?redirect=${encodeURIComponent(redirectTo)}`
    : ''

  return (
    <AuthLayout
      title="Sign in"
      subtitle="Access your cart, orders and seller dashboard."
      footer={
        <p>
          New to Pachmisheli?{' '}
          <Link href={`/register${redirectQuery}`} className="font-medium text-primary">
            Create an account
          </Link>
        </p>
      }
    >
      <form className="space-y-4" onSubmit={onSubmit}>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-primary"
            >
              Forgot password?
            </Link>
          </div>
          <PasswordInput
            id="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="••••••••"
          />
        </div>

        {error ? (
          <div className="space-y-1" role="alert">
            <p className="text-sm text-destructive">{error}</p>
            {needsVerification ? (
              <Link
                href={`/verify-email?email=${encodeURIComponent(email.trim())}${redirectTo ? `&redirect=${encodeURIComponent(redirectTo)}` : ''}`}
                className="text-sm font-medium text-primary"
              >
                Verify your email
              </Link>
            ) : null}
          </div>
        ) : null}

        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <span className="text-xs text-muted-foreground">OR</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <Button
        type="button"
        variant="outline"
        className="w-full"
        onClick={() => googleLogin(redirectTo ?? '/account')}
      >
        <GoogleIcon className="size-4" />
        Continue with Google
      </Button>
    </AuthLayout>
  )
}
