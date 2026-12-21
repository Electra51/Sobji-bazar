'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRight,
  BadgePercent,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  ClipboardCheck,
  LayoutDashboard,
  Mail,
  Package,
  ShieldCheck,
  Sparkles,
  Store,
  TrendingUp,
  UserPlus,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { AuthUser, SellerApplication } from '@/types/api'

interface BecomeSellerLandingProps {
  onStart: () => void
  user: AuthUser | null
  rejectedApplication: SellerApplication | null
}

const benefits = [
  {
    icon: Store,
    title: 'Your own online store',
    description:
      'Get a branded storefront with your store name, logo and description that customers can discover.',
  },
  {
    icon: TrendingUp,
    title: 'Reach more customers',
    description:
      'Show your products to local shoppers looking for fresh groceries, daily essentials and more.',
  },
  {
    icon: Package,
    title: 'Easy product management',
    description:
      'Upload category-wise products with variants, stock, pricing and product details from your dashboard.',
  },
  {
    icon: LayoutDashboard,
    title: 'Order management dashboard',
    description:
      'Receive orders, update their status, track earnings and reply to customer reviews in one place.',
  },
  {
    icon: BadgePercent,
    title: 'Run weekly discounts',
    description:
      'Request weekly offers on your approved products to attract more buyers and boost sales.',
  },
  {
    icon: ShieldCheck,
    title: 'Trusted marketplace',
    description:
      'Every seller and product is admin-verified so customers shop with confidence.',
  },
]

const onboardingSteps = [
  {
    icon: UserPlus,
    title: 'Account information',
    description: 'Create your seller account with full name, email and password.',
  },
  {
    icon: Mail,
    title: 'Email verification',
    description: 'Verify your email address with the 6-digit OTP we send you.',
  },
  {
    icon: Store,
    title: 'Store information',
    description: 'Add your store name, description, logo and store category.',
  },
  {
    icon: ClipboardCheck,
    title: 'Contact & business details',
    description: 'Provide phone number, address, trade license and NID.',
  },
  {
    icon: CheckCircle2,
    title: 'Review & submit',
    description: 'Review your information, accept the terms and submit.',
  },
  {
    icon: ShieldCheck,
    title: 'Admin verification',
    description: 'Our team reviews your application and approves or rejects it.',
  },
]

const faqs = [
  {
    question: 'How do I become a seller on Sobji Bazar?',
    answer:
      'Click "Become a Seller", create an account, verify your email with the OTP, then submit your store and business details. Our admin team reviews your application and notifies you once it is approved or rejected.',
  },
  {
    question: 'Is there any fee to open a store?',
    answer:
      'Applying is completely free. Once you start selling, a commission is applied per delivered order as per the seller agreement. You can see your commission rate and earnings in your seller dashboard.',
  },
  {
    question: 'What documents do I need for the application?',
    answer:
      'You will need your store name, a short description, an optional store logo, a store category, your phone number, store address, trade license number and NID number.',
  },
  {
    question: 'How long does admin verification take?',
    answer:
      'Most applications are reviewed within 1–2 business days. You will receive an in-app notification and an email once your application is approved or rejected. You can also check the status anytime on the Become a Seller page.',
  },
  {
    question: 'Why do I need to verify my email first?',
    answer:
      'Email verification keeps your seller account secure and ensures we can reach you about orders, payouts and application updates. It only takes a minute with the 6-digit OTP.',
  },
  {
    question: 'Can I re-apply if my application is rejected?',
    answer:
      'Yes. If your application is rejected, sign in and open the Become a Seller page. You will see the rejection reason and can update your details and submit a new application.',
  },
  {
    question: 'When can I start adding products?',
    answer:
      'Once the admin approves your application, your account is upgraded to a seller account. Sign in and open the seller dashboard to add your products. Each new product is reviewed by admin before going live.',
  },
]

export default function BecomeSellerLanding({
  onStart,
  user,
  rejectedApplication,
}: BecomeSellerLandingProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0)
  const ctaLabel = user
    ? 'Continue to store details'
    : 'Start seller registration'

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="text-sm font-semibold text-primary"
        >
          Sobji Bazar
        </Link>
        <div className="flex items-center gap-3 text-sm">
          {user ? (
            <>
              <span className="text-muted-foreground">
                Signed in as{' '}
                <span className="font-medium text-foreground">
                  {user.name}
                </span>
              </span>
              <Link
                href="/"
                className="font-medium text-primary hover:underline"
              >
                Back to store
              </Link>
            </>
          ) : (
            <>
              <span className="text-muted-foreground">
                Already have an account?
              </span>
              <Link
                href="/login?redirect=/become-seller"
                className="font-medium text-primary hover:underline"
              >
                Sign in
              </Link>
            </>
          )}
        </div>
      </div>

      {rejectedApplication ? (
        <Card className="mt-6 border-destructive/30 p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="font-semibold text-destructive">
                Your previous application was rejected
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {rejectedApplication.adminNote
                  ? `Reason: ${rejectedApplication.adminNote}`
                  : 'Update your details and submit a new application.'}
              </p>
            </div>
            <Button type="button" size="sm" onClick={onStart}>
              Update &amp; re-apply
              <ArrowRight className="size-4" />
            </Button>
          </div>
        </Card>
      ) : null}

      <div className="mt-8 grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary">
            <Sparkles className="size-3.5" />
            Sell on Sobji Bazar
          </span>
          <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
            Grow your grocery business with{' '}
            <span className="text-primary">Sobji Bazar</span>
          </h1>
          <p className="mt-4 max-w-xl text-base text-muted-foreground">
            Join a marketplace built for local sellers. Open your online store,
            list your products, manage orders and connect with customers across
            the city — all from one easy dashboard.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Button type="button" size="lg" onClick={onStart}>
              {ctaLabel}
              <ArrowRight className="size-4" />
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/">Browse storefront</Link>
            </Button>
          </div>

          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Check className="size-4 text-primary" />
              Free to apply
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="size-4 text-primary" />
              Transparent commission
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Check className="size-4 text-primary" />
              Admin-verified marketplace
            </span>
          </div>
        </div>

        <div className="relative min-h-[280px] overflow-hidden rounded-2xl sm:min-h-[360px]">
          <Image
            src="/images/shop.jpg"
            alt="Market stall with fresh fruit and vegetables"
            fill
            priority
            sizes="(min-width: 1024px) 45vw, 100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
          <div className="absolute right-5 bottom-5 left-5 rounded-xl bg-white/95 p-4 shadow-lg backdrop-blur">
            <p className="text-sm font-semibold text-foreground">
              From application to first order in days
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Create account → Verify email → Submit store → Get approved →
              Start selling.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-16">
        <div className="text-center">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Why sell with us?
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">
            Everything you need to run your online grocery store, without
            building it yourself.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {benefits.map((benefit) => (
            <Card key={benefit.title} className="p-5">
              <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <benefit.icon className="size-5" />
              </div>
              <h3 className="mt-4 font-semibold">{benefit.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {benefit.description}
              </p>
            </Card>
          ))}
        </div>
      </div>

      <div className="mt-16">
        <div className="text-center">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            How seller registration works
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">
            Six simple steps from creating your account to opening your store.
          </p>
        </div>

        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {onboardingSteps.map((step, index) => (
            <li key={step.title}>
              <Card className="h-full p-5">
                <div className="flex items-center justify-between">
                  <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <step.icon className="size-5" />
                  </div>
                  <span className="text-sm font-bold text-muted-foreground/60">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>
                <h3 className="mt-4 font-semibold">{step.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </Card>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-16" id="faq">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary">
            <CircleHelp className="size-3.5" />
            Frequently asked questions
          </span>
          <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
            Questions sellers ask us
          </h2>
        </div>

        <div className="mx-auto mt-6 max-w-3xl space-y-3">
          {faqs.map((faq, index) => {
            const open = openFaq === index

            return (
              <Card key={faq.question} className="gap-0 overflow-hidden py-0">
                <button
                  type="button"
                  onClick={() => setOpenFaq(open ? null : index)}
                  aria-expanded={open}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <span className="text-sm font-semibold text-foreground sm:text-base">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={cn(
                      'size-4 shrink-0 text-muted-foreground transition-transform',
                      open && 'rotate-180',
                    )}
                  />
                </button>
                {open ? (
                  <p className="border-t px-5 py-4 text-sm leading-relaxed text-muted-foreground">
                    {faq.answer}
                  </p>
                ) : null}
              </Card>
            )
          })}
        </div>
      </div>

      <div className="mt-16 overflow-hidden rounded-2xl bg-gradient-to-r from-primary to-emerald-600 p-6 text-primary-foreground sm:p-10">
        <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-bold">Ready to open your store?</h2>
            <p className="mt-1.5 max-w-xl text-sm text-white/85">
              {user
                ? 'Your account is verified. Continue to the store details step to finish your application.'
                : 'Create your account, verify your email and submit your store details in just a few minutes.'}
            </p>
          </div>
          <Button
            type="button"
            size="lg"
            variant="secondary"
            className="shrink-0"
            onClick={onStart}
          >
            {ctaLabel}
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </div>
    </section>
  )
}
