'use client'

import { Link } from '@/i18n/navigation'
import { useRouter } from '@/i18n/navigation'
import { type FormEvent, useState } from 'react'
import { useTranslations } from 'next-intl'
import toast from 'react-hot-toast'

import AuthLayout from '@/components/auth/AuthLayout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ApiError, api } from '@/lib/api'

export default function ForgotPasswordPage() {
  const t = useTranslations()
  const router = useRouter()

  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      await api.post('/api/v1/auth/forget-password', {
        email: email.trim(),
      })
      toast.success('If the email is registered, an OTP has been sent.')
      router.push(`/reset-password?email=${encodeURIComponent(email.trim())}`)
    } catch (forgotError) {
      setError(
        forgotError instanceof ApiError
          ? forgotError.message
          : 'Could not send the reset OTP. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title={t('auth.forgotPasswordTitle')}
      subtitle={t('auth.forgotSubtitle')}
      footer={
        <p>
          Remembered it?{' '}
          <Link href="/login" className="font-medium text-primary">
            {t('auth.backToLogin')}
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
            placeholder="you@example.com"
          />
        </div>

        {error ? (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        ) : null}

        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? t('auth.sendingOtp') : t('auth.sendResetOtp')}
        </Button>
      </form>
    </AuthLayout>
  )
}
