'use client'

import { Link } from '@/i18n/navigation'
import { useRouter } from '@/i18n/navigation'
import { type FormEvent, useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import toast from 'react-hot-toast'

import AuthLayout from '@/components/auth/AuthLayout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ApiError, api } from '@/lib/api'
import { useAuth } from '@/lib/auth'

export default function VerifyEmailPage() {
  const t = useTranslations()
  const router = useRouter()
  const { refresh } = useAuth()

  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [redirectTo, setRedirectTo] = useState<string | null>(null)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const queryEmail = params.get('email')
    const next = params.get('redirect')

    if (queryEmail) {
      setEmail(queryEmail)
    }

    if (next && next.startsWith('/') && !next.startsWith('//')) {
      setRedirectTo(next)
    }
  }, [])

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      await api.post('/api/v1/auth/verify-email', {
        email: email.trim(),
        otp: otp.trim(),
      })
      await refresh()
      toast.success('Email verified. You can sign in now.')
      router.push(
        redirectTo
          ? `/login?redirect=${encodeURIComponent(redirectTo)}`
          : '/login',
      )
    } catch (verifyError) {
      setError(
        verifyError instanceof ApiError
          ? verifyError.message
          : 'Could not verify the OTP. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title={t('auth.verifyEmailTitle')}
      subtitle={t('auth.verifyEmailSubtitle')}
      footer={
        <p>
          Already verified?{' '}
          <Link
            href={`/login${redirectTo ? `?redirect=${encodeURIComponent(redirectTo)}` : ''}`}
            className="font-medium text-primary"
          >
            Sign in
          </Link>
        </p>
      }
    >
      <form className="space-y-4" onSubmit={onSubmit}>
        <div className="space-y-2">
          <Label htmlFor="email">{t('auth.email')}</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder={t('auth.emailPlaceholder')}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="otp">OTP</Label>
          <Input
            id="otp"
            inputMode="numeric"
            autoComplete="one-time-code"
            required
            minLength={6}
            maxLength={6}
            value={otp}
            onChange={(event) =>
              setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))
            }
            placeholder="123456"
            className="tracking-[0.5em]"
          />
        </div>

        {error ? (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        ) : null}

        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? t('auth.verifying') : t('auth.verifyEmail')}
        </Button>
      </form>
    </AuthLayout>
  )
}
