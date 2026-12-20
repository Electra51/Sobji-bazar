'use client'

import Image from 'next/image'
import Link from 'next/link'
import { type FormEvent, useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import PasswordInput from '@/components/auth/PasswordInput'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { ApiError, api } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import type { SellerApplication } from '@/types/api'

const emptyForm = {
  storeName: '',
  description: '',
  contactNumber: '',
  address: '',
  registrationNumber: '',
  nidNumber: '',
}

const statusStyles: Record<SellerApplication['status'], string> = {
  PENDING: 'bg-amber-100 text-amber-800',
  APPROVED: 'bg-primary/10 text-primary',
  REJECTED: 'bg-destructive/10 text-destructive',
}

export default function BecomeSellerPage() {
  const { user, loading, refresh } = useAuth()

  const [application, setApplication] = useState<SellerApplication | null>(null)
  const [loadingApplication, setLoadingApplication] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Guest application creates a customer account with these credentials.
  const [accountName, setAccountName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [guestSubmitted, setGuestSubmitted] = useState<{
    email: string
    application: SellerApplication
  } | null>(null)

  const loadApplication = useCallback(async () => {
    setLoadingApplication(true)

    try {
      const data = await api.get<SellerApplication | null>(
        '/api/v1/seller/application',
      )
      setApplication(data)

      if (data?.status === 'APPROVED') {
        void refresh()
      }
    } catch {
      setApplication(null)
    } finally {
      setLoadingApplication(false)
    }
  }, [refresh])

  useEffect(() => {
    if (user && user.role === 'CUSTOMER' && !user.seller) {
      void loadApplication()
    }
  }, [user, loadApplication])

  const updateField = (field: keyof typeof emptyForm, value: string) => {
    setForm((current) => ({ ...current, [field]: value }))
  }

  const storePayload = () => ({
    storeName: form.storeName.trim(),
    description: form.description.trim() || undefined,
    contactNumber: form.contactNumber.trim(),
    address: form.address.trim(),
    registrationNumber: form.registrationNumber.trim() || undefined,
    nidNumber: form.nidNumber.trim() || undefined,
  })

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      if (!user) {
        const trimmedName = accountName.trim()
        const trimmedEmail = email.trim()

        if (trimmedName.length < 2) {
          setError('Please enter your full name.')
          return
        }

        if (!trimmedEmail) {
          setError('Please enter your email address.')
          return
        }

        if (password.length < 8) {
          setError('Password must be at least 8 characters long.')
          return
        }

        if (password !== confirmPassword) {
          setError('Passwords do not match.')
          return
        }

        const result = await api.post<{
          application: SellerApplication
          account: { id: string; name: string; email: string }
        }>('/api/v1/seller/apply-guest', {
          name: trimmedName,
          email: trimmedEmail,
          password,
          ...storePayload(),
        })

        setGuestSubmitted({
          email: result.account.email,
          application: result.application,
        })
        toast.success(
          'Application submitted! We will email you after admin approval.',
        )
        return
      }

      const result = await api.post<SellerApplication>(
        '/api/v1/seller/apply',
        storePayload(),
      )

      setApplication(result)
      toast.success('Application submitted. We will review it shortly.')
    } catch (submitError) {
      setError(
        submitError instanceof ApiError
          ? submitError.message
          : 'Could not submit your application. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const renderStatus = (current: SellerApplication) => (
    <>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Seller application</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Submitted {new Date(current.createdAt).toLocaleDateString()}
          </p>
        </div>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusStyles[current.status]}`}
        >
          {current.status}
        </span>
      </div>

      <div className="mt-5 space-y-2 text-sm">
        <p>
          <span className="font-medium">Store:</span> {current.storeName}
        </p>
        <p>
          <span className="font-medium">Contact:</span> {current.contactNumber}
        </p>
        <p>
          <span className="font-medium">Address:</span> {current.address}
        </p>
      </div>

      <p className="mt-5 text-sm text-muted-foreground">
        {current.status === 'PENDING'
          ? 'Our team is reviewing your application.'
          : 'Your store is approved. If the seller dashboard is not visible yet, refresh the page.'}
      </p>

      {current.adminNote ? (
        <p className="mt-2 text-sm text-destructive">{current.adminNote}</p>
      ) : null}
    </>
  )

  const renderGuestSuccess = (submitted: {
    email: string
    application: SellerApplication
  }) => (
    <Card className="p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Application submitted</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {submitted.application.storeName}
          </p>
        </div>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusStyles[submitted.application.status]}`}
        >
          {submitted.application.status}
        </span>
      </div>

      <p className="mt-4 text-sm text-muted-foreground">
        Your application has been sent to the admin for review. Once approved,
        we will email a verification OTP to{' '}
        <span className="font-medium text-foreground">{submitted.email}</span>.
        Enter that OTP on the Verify email page, then sign in to access your
        seller dashboard.
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        <Button asChild variant="outline">
          <Link href="/login?redirect=/become-seller">Sign in</Link>
        </Button>
        <Button asChild variant="ghost">
          <Link href="/">Back to home</Link>
        </Button>
      </div>
    </Card>
  )

  const renderForm = (guest: boolean) => (
    <Card className="p-6">
      <h1 className="text-2xl font-semibold">Become a seller</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {guest
          ? 'Fill in your details to request a seller account. Submitting will create your customer account with this email.'
          : 'Tell us about your store. Our team reviews applications before going live.'}
      </p>

      <form className="mt-6 space-y-4" onSubmit={onSubmit}>
        {guest ? (
          <div className="space-y-4 rounded-lg border p-4">
            <h2 className="text-sm font-semibold">Your account</h2>

            <div className="space-y-2">
              <Label htmlFor="accountName">Full name</Label>
              <Input
                id="accountName"
                required
                autoComplete="name"
                value={accountName}
                onChange={(event) => setAccountName(event.target.value)}
                placeholder="Your name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="accountEmail">Email</Label>
              <Input
                id="accountEmail"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="accountPassword">Password</Label>
                <PasswordInput
                  id="accountPassword"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="At least 8 characters"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="accountConfirmPassword">
                  Confirm password
                </Label>
                <PasswordInput
                  id="accountConfirmPassword"
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(event) =>
                    setConfirmPassword(event.target.value)
                  }
                  placeholder="Repeat your password"
                />
              </div>
            </div>

            <p className="text-xs text-muted-foreground">
              You will verify this email with an OTP after submitting.
            </p>
          </div>
        ) : null}

        {guest ? <h2 className="text-sm font-semibold">Store details</h2> : null}

        <div className="space-y-2">
          <Label htmlFor="storeName">Store name</Label>
          <Input
            id="storeName"
            required
            value={form.storeName}
            onChange={(event) =>
              updateField('storeName', event.target.value)
            }
            placeholder="Fresh Bazar"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            rows={3}
            value={form.description}
            onChange={(event) =>
              updateField('description', event.target.value)
            }
            placeholder="What do you sell?"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="contactNumber">Contact number</Label>
            <Input
              id="contactNumber"
              required
              value={form.contactNumber}
              onChange={(event) =>
                updateField('contactNumber', event.target.value)
              }
              placeholder="01712345678"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="registrationNumber">Trade license (optional)</Label>
            <Input
              id="registrationNumber"
              value={form.registrationNumber}
              onChange={(event) =>
                updateField('registrationNumber', event.target.value)
              }
              placeholder="TRAD-123"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="address">Store address</Label>
          <Textarea
            id="address"
            rows={2}
            required
            value={form.address}
            onChange={(event) => updateField('address', event.target.value)}
            placeholder="Area, city"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="nidNumber">NID number (optional)</Label>
          <Input
            id="nidNumber"
            value={form.nidNumber}
            onChange={(event) => updateField('nidNumber', event.target.value)}
            placeholder="1990123456789"
          />
        </div>

        {error ? (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        ) : null}

        <Button type="submit" disabled={submitting}>
          {submitting
            ? 'Submitting…'
            : guest
              ? 'Create account & submit application'
              : 'Submit application'}
        </Button>
      </form>

      {guest ? (
        <p className="mt-4 text-sm text-muted-foreground">
          Already have an account?{' '}
          <Link
            href="/login?redirect=/become-seller"
            className="font-medium text-primary"
          >
            Sign in
          </Link>
        </p>
      ) : null}
    </Card>
  )

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="relative hidden min-h-[480px] overflow-hidden rounded-2xl lg:block">
          <Image
            src="/images/shop.jpg"
            alt="Market stall with fresh fruit and vegetables"
            fill
            priority
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
          <div className="absolute bottom-8 left-8 max-w-xs text-white">
            <p className="text-2xl font-semibold">Sell on Sobji Bazar</p>
            <p className="mt-2 text-sm text-white/80">
              Reach customers across the city, manage orders and grow your
              store.
            </p>
          </div>
        </div>

        <div className="space-y-6">
          <Link
            href="/"
            className="inline-block text-sm font-semibold text-primary"
          >
            Sobji Bazar
          </Link>

          {loading ? (
            <div className="h-72 animate-pulse rounded-xl bg-muted" />
          ) : guestSubmitted ? (
            renderGuestSuccess(guestSubmitted)
          ) : !user ? (
            renderForm(true)
          ) : user.role === 'ADMIN' ? (
            <Card className="p-6">
              <h1 className="text-2xl font-semibold">Admin account</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Admin accounts cannot apply to become sellers.
              </p>
            </Card>
          ) : user.seller || user.role === 'SELLER' ? (
            <Card className="p-6">
              <h1 className="text-2xl font-semibold">
                You are already a seller
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Store: {user.seller?.name ?? 'Your store'}
              </p>
              <Button asChild className="mt-5">
                <Link href="/account">Go to account</Link>
              </Button>
            </Card>
          ) : loadingApplication ? (
            <div className="h-72 animate-pulse rounded-xl bg-muted" />
          ) : application && application.status !== 'REJECTED' ? (
            <Card className="p-6">{renderStatus(application)}</Card>
          ) : (
            <>
              {application?.status === 'REJECTED' ? (
                <Card className="border-destructive/30 p-6">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h2 className="text-lg font-semibold">
                        Application rejected
                      </h2>
                      <p className="mt-1 text-sm text-muted-foreground">
                        You can update your details and apply again.
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusStyles[application.status]}`}
                    >
                      {application.status}
                    </span>
                  </div>
                  {application.adminNote ? (
                    <p className="mt-3 text-sm text-destructive">
                      {application.adminNote}
                    </p>
                  ) : null}
                </Card>
              ) : null}
              {renderForm(false)}
            </>
          )}
        </div>
      </div>
    </section>
  )
}
