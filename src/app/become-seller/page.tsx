'use client'

import Image from 'next/image'
import Link from 'next/link'
import { type FormEvent, useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'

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

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      const result = await api.post<SellerApplication>(
        '/api/v1/seller/apply',
        {
          storeName: form.storeName.trim(),
          description: form.description.trim() || undefined,
          contactNumber: form.contactNumber.trim(),
          address: form.address.trim(),
          registrationNumber: form.registrationNumber.trim() || undefined,
          nidNumber: form.nidNumber.trim() || undefined,
        },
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

  const renderForm = () => (
    <Card className="p-6">
      <h1 className="text-2xl font-semibold">Become a seller</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Tell us about your store. Our team reviews applications before going
        live.
      </p>

      <form className="mt-6 space-y-4" onSubmit={onSubmit}>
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
          {submitting ? 'Submitting…' : 'Submit application'}
        </Button>
      </form>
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
          {loading ? (
            <div className="h-72 animate-pulse rounded-xl bg-muted" />
          ) : !user ? (
            <Card className="p-6">
              <h1 className="text-2xl font-semibold">Become a seller</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Sign in to apply to sell on Sobji Bazar. New here? Create an
                account first.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button asChild>
                  <Link href="/login?redirect=/become-seller">
                    Sign in to apply
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/register">Create an account</Link>
                </Button>
              </div>
            </Card>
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
              {renderForm()}
            </>
          )}
        </div>
      </div>
    </section>
  )
}
