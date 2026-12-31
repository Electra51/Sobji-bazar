'use client'

import { type ReactNode, useCallback, useEffect, useState } from 'react'
import { Link } from '@/i18n/navigation'
import {
  Check,
  CheckCircle2,
  Clock,
  RefreshCw,
  ShieldCheck,
  Store,
} from 'lucide-react'
import toast from 'react-hot-toast'

import BrandLogo from '@/components/brand/BrandLogo'
import BecomeSellerLanding from '@/components/seller-onboarding/BecomeSellerLanding'
import SellerOnboardingWizard from '@/components/seller-onboarding/SellerOnboardingWizard'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { api } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { cn } from '@/lib/utils'
import type { SellerApplication } from '@/types/api'

const statusStyles: Record<SellerApplication['status'], string> = {
  PENDING: 'bg-amber-100 text-amber-800',
  APPROVED: 'bg-emerald-100 text-emerald-700',
  REJECTED: 'bg-red-100 text-red-700',
}

function PendingApplicationView({
  application,
  onRefresh,
  refreshing,
}: {
  application: SellerApplication
  onRefresh: () => void
  refreshing: boolean
}) {
  const timeline = [
    {
      title: 'Account created',
      description: 'Your seller account has been created.',
      state: 'done' as const,
    },
    {
      title: 'Email verified',
      description: 'Your email address is verified with OTP.',
      state: 'done' as const,
    },
    {
      title: 'Store information added',
      description: 'Store name, category and details saved.',
      state: 'done' as const,
    },
    {
      title: 'Contact & business details added',
      description: 'Phone, address, trade license and NID submitted.',
      state: 'done' as const,
    },
    {
      title: 'Application submitted',
      description: `Submitted on ${new Date(application.createdAt).toLocaleDateString()}.`,
      state: 'done' as const,
    },
    {
      title: 'Admin verification',
      description:
        'Our admin team is reviewing your application. This usually takes 1–2 business days.',
      state: 'active' as const,
    },
    {
      title: 'Final decision',
      description:
        'You will receive an in-app notification and email once your application is approved or rejected.',
      state: 'upcoming' as const,
    },
  ]

  return (
    <section className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <BrandLogo size="sm" />

      <Card className="mt-6 p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700">
              <Clock className="size-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                Application submitted
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Your seller application is now waiting for admin verification.
              </p>
            </div>
          </div>
          <span
            className={cn(
              'rounded-full px-2.5 py-0.5 text-xs font-medium',
              statusStyles[application.status],
            )}
          >
            {application.status}
          </span>
        </div>

        <div className="mt-6 rounded-xl border bg-muted/30 p-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-white">
              {application.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={application.logo}
                  alt={`${application.storeName} logo`}
                  className="h-full w-full object-contain p-1"
                />
              ) : (
                <Store className="size-5 text-muted-foreground" />
              )}
            </div>
            <div className="min-w-0">
              <p className="font-semibold">{application.storeName}</p>
              {application.description ? (
                <p className="line-clamp-2 text-sm text-muted-foreground">
                  {application.description}
                </p>
              ) : null}
            </div>
          </div>

          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-muted-foreground">Phone</dt>
              <dd className="font-medium">{application.contactNumber}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Trade license</dt>
              <dd className="font-medium">
                {application.registrationNumber || '—'}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs text-muted-foreground">Address</dt>
              <dd className="font-medium">{application.address}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">NID</dt>
              <dd className="font-medium">{application.nidNumber || '—'}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Submitted</dt>
              <dd className="font-medium">
                {new Date(application.createdAt).toLocaleString('en-GB', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </dd>
            </div>
          </dl>
        </div>

        <h2 className="mt-7 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Application progress
        </h2>
        <ol className="mt-4 space-y-0">
          {timeline.map((item, index) => (
            <li key={item.title} className="flex gap-3">
              <div className="flex flex-col items-center">
                <span
                  className={cn(
                    'flex size-7 shrink-0 items-center justify-center rounded-full',
                    item.state === 'done'
                      ? 'bg-primary text-primary-foreground'
                      : item.state === 'active'
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-muted text-muted-foreground',
                  )}
                >
                  {item.state === 'done' ? (
                    <Check className="size-4" />
                  ) : item.state === 'active' ? (
                    <Clock className="size-4" />
                  ) : (
                    <ShieldCheck className="size-4" />
                  )}
                </span>
                {index < timeline.length - 1 ? (
                  <span
                    className={cn(
                      'my-1 h-full w-px flex-1',
                      item.state === 'done' ? 'bg-primary/40' : 'bg-border',
                    )}
                  />
                ) : null}
              </div>
              <div className="pb-5">
                <p
                  className={cn(
                    'text-sm font-medium',
                    item.state === 'upcoming'
                      ? 'text-muted-foreground'
                      : 'text-foreground',
                  )}
                >
                  {item.title}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-2 flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={refreshing}
            onClick={onRefresh}
          >
            <RefreshCw
              className={cn('size-4', refreshing && 'animate-spin')}
            />
            {refreshing ? 'Checking status…' : 'Refresh status'}
          </Button>
          <Button asChild variant="ghost">
            <Link href="/">Back to home</Link>
          </Button>
        </div>
      </Card>
    </section>
  )
}

export default function BecomeSellerPage() {
  const { user, loading, refresh, logout } = useAuth()

  const [application, setApplication] = useState<SellerApplication | null>(null)
  const [loadingApplication, setLoadingApplication] = useState(false)
  const [view, setView] = useState<'landing' | 'wizard'>('landing')
  const [refreshing, setRefreshing] = useState(false)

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
    if (loading) return

    if (user && user.role === 'CUSTOMER' && !user.seller) {
      void loadApplication()
    } else {
      setApplication(null)
    }
  }, [loading, user, loadApplication])

  const checkStatus = async () => {
    setRefreshing(true)

    try {
      await refresh()
      await loadApplication()
      toast.success('Status refreshed')
    } finally {
      setRefreshing(false)
    }
  }

  let content: ReactNode

  if (loading) {
    content = (
      <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-96 animate-pulse rounded-xl bg-muted" />
      </section>
    )
  } else if (user?.role === 'ADMIN') {
    content = (
      <section className="mx-auto w-full max-w-xl px-4 py-12 sm:px-6 lg:px-8">
        <BrandLogo className="mb-5" />
        <Card className="p-6">
          <h1 className="text-2xl font-semibold">Admin account</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Admin accounts cannot apply to become sellers.
          </p>
          <Button asChild className="mt-5">
            <Link href="/admin">Go to admin dashboard</Link>
          </Button>
        </Card>
      </section>
    )
  } else if (user && (user.role === 'SELLER' || user.seller)) {
    content = (
      <section className="mx-auto w-full max-w-xl px-4 py-12 sm:px-6 lg:px-8">
        <BrandLogo className="mb-5" />
        <Card className="p-6">
          <div className="flex size-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="size-5" />
          </div>
          <h1 className="mt-4 text-2xl font-semibold">
            You are already a seller
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Store: {user.seller?.name ?? 'Your store'} — manage products,
            orders and your store from the seller dashboard.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button asChild>
              <Link href="/seller">Go to seller dashboard</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/">Back to home</Link>
            </Button>
          </div>
        </Card>
      </section>
    )
  } else if (
    user &&
    user.role === 'CUSTOMER' &&
    !user.seller &&
    !user.isSellerApplicant &&
    !application
  ) {
    content = (
      <section className="mx-auto w-full max-w-xl px-4 py-12 sm:px-6 lg:px-8">
        <BrandLogo className="mb-5" />
        <Card className="p-6">
          <h1 className="text-2xl font-semibold">Customer account</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Customer accounts cannot apply to become sellers. If you want to
            open a store, sign out and create a new seller account with a
            different email address.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button type="button" onClick={() => void logout()}>
              Sign out
            </Button>
            <Button asChild variant="outline">
              <Link href="/account">Go to my account</Link>
            </Button>
          </div>
        </Card>
      </section>
    )
  } else if (view === 'wizard') {
    content = (
      <SellerOnboardingWizard
        user={user}
        previousApplication={
          application?.status === 'REJECTED' ? application : null
        }
        onSubmitted={(submitted) => {
          setApplication(submitted)
          setView('landing')
          void refresh()
          toast.success(
            'Application submitted. Waiting for admin verification.',
          )
        }}
        onCancel={() => setView('landing')}
      />
    )
  } else if (loadingApplication) {
    content = (
      <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-96 animate-pulse rounded-xl bg-muted" />
      </section>
    )
  } else if (application?.status === 'PENDING') {
    content = (
      <PendingApplicationView
        application={application}
        onRefresh={() => void checkStatus()}
        refreshing={refreshing}
      />
    )
  } else if (application?.status === 'APPROVED') {
    content = (
      <section className="mx-auto w-full max-w-xl px-4 py-12 sm:px-6 lg:px-8">
        <BrandLogo className="mb-5" />
        <Card className="p-6">
          <div className="flex size-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="size-5" />
          </div>
          <h1 className="mt-4 text-2xl font-semibold">
            Your store is approved
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Sign in to the seller dashboard to start adding your products.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button asChild>
              <Link href="/seller">Go to seller dashboard</Link>
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => void refresh()}
            >
              Refresh account
            </Button>
          </div>
        </Card>
      </section>
    )
  } else {
    content = (
      <BecomeSellerLanding
        user={user}
        rejectedApplication={
          application?.status === 'REJECTED' ? application : null
        }
        onStart={() => setView('wizard')}
      />
    )
  }

  return <>{content}</>
}
