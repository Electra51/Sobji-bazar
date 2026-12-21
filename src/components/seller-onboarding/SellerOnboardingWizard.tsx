'use client'

import { type FormEvent, useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  FileText,
  Image as ImageIcon,
  Loader2,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Store,
  Upload,
  UserRound,
  X,
} from 'lucide-react'
import toast from 'react-hot-toast'

import PasswordInput from '@/components/auth/PasswordInput'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { ApiError, api, uploadFile } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { cn } from '@/lib/utils'
import type { AuthUser, Category, SellerApplication } from '@/types/api'

interface SellerOnboardingWizardProps {
  user: AuthUser | null
  previousApplication: SellerApplication | null
  onSubmitted: (application: SellerApplication) => void
  onCancel: () => void
}

const wizardSteps = [
  { number: 1, title: 'Account', description: 'Basic account details' },
  { number: 2, title: 'Verify email', description: 'Email OTP verification' },
  { number: 3, title: 'Store info', description: 'Store name, logo & category' },
  {
    number: 4,
    title: 'Contact & business',
    description: 'Phone, address, trade license & NID',
  },
  { number: 5, title: 'Review & submit', description: 'Confirm and apply' },
]

export default function SellerOnboardingWizard({
  user,
  previousApplication,
  onSubmitted,
  onCancel,
}: SellerOnboardingWizardProps) {
  const { register, login } = useAuth()

  const [step, setStep] = useState(user ? 3 : 1)
  const [error, setError] = useState<string | null>(null)

  // Step 1 — account information (guest only)
  const [fullName, setFullName] = useState(
    previousApplication?.user?.name ?? '',
  )
  const [email, setEmail] = useState(previousApplication?.user?.email ?? '')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [accountSubmitting, setAccountSubmitting] = useState(false)

  // Step 2 — email OTP
  const [otp, setOtp] = useState('')
  const [verifying, setVerifying] = useState(false)
  const [resending, setResending] = useState(false)
  const [resendCooldown, setResendCooldown] = useState(0)

  // Step 3 — store information
  const [storeName, setStoreName] = useState(
    previousApplication?.storeName ?? '',
  )
  const [description, setDescription] = useState(
    previousApplication?.description ?? '',
  )
  const [logo, setLogo] = useState(previousApplication?.logo ?? '')
  const [storeCategoryId, setStoreCategoryId] = useState(
    previousApplication?.storeCategoryId ?? '',
  )
  const [categories, setCategories] = useState<Category[]>([])
  const [loadingCategories, setLoadingCategories] = useState(true)
  const [uploadingLogo, setUploadingLogo] = useState(false)
  const logoInputRef = useRef<HTMLInputElement>(null)

  // Step 4 — contact & business details
  const [contactNumber, setContactNumber] = useState(
    previousApplication?.contactNumber ?? '',
  )
  const [address, setAddress] = useState(previousApplication?.address ?? '')
  const [registrationNumber, setRegistrationNumber] = useState(
    previousApplication?.registrationNumber ?? '',
  )
  const [nidNumber, setNidNumber] = useState(
    previousApplication?.nidNumber ?? '',
  )

  // Step 5 — terms & submit
  const [agreedToTerms, setAgreedToTerms] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let active = true

    api
      .get<Category[]>('/api/v1/category')
      .then((data) => {
        if (active) setCategories(data)
      })
      .catch(() => {
        if (active) setError('Could not load store categories.')
      })
      .finally(() => {
        if (active) setLoadingCategories(false)
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (resendCooldown <= 0) return

    const timer = window.setInterval(() => {
      setResendCooldown((value) => Math.max(0, value - 1))
    }, 1000)

    return () => window.clearInterval(timer)
  }, [resendCooldown])

  const goToStep = (nextStep: number) => {
    setError(null)
    setStep(nextStep)
  }

  const submitAccount = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)

    const trimmedName = fullName.trim()
    const trimmedEmail = email.trim()

    if (trimmedName.length < 2) {
      setError('Please enter your full name.')
      return
    }

    if (!/^\S+@\S+\.\S+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.')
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

    setAccountSubmitting(true)

    try {
      await register(trimmedName, trimmedEmail, password)
      setOtp('')
      setResendCooldown(30)
      toast.success('Account created. Check your email for the OTP.')
      goToStep(2)
    } catch (registerError) {
      setError(
        registerError instanceof ApiError
          ? registerError.message
          : 'Could not create your account. Please try again.',
      )
    } finally {
      setAccountSubmitting(false)
    }
  }

  const verifyOtp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)

    if (otp.length !== 6) {
      setError('Please enter the 6-digit OTP.')
      return
    }

    setVerifying(true)

    try {
      await api.post('/api/v1/auth/verify-email', {
        email: email.trim(),
        otp,
      })
    } catch (verifyError) {
      setError(
        verifyError instanceof ApiError
          ? verifyError.message
          : 'Could not verify the OTP. Please try again.',
      )
      setVerifying(false)
      return
    }

    try {
      await login(email.trim(), password)
      toast.success('Email verified successfully.')
      goToStep(3)
    } catch {
      setError(
        'Your email is verified, but automatic sign-in failed. Please sign in and continue from Become a Seller.',
      )
    } finally {
      setVerifying(false)
    }
  }

  const resendOtp = async () => {
    if (resendCooldown > 0 || resending) return

    setError(null)
    setResending(true)

    try {
      await api.post('/api/v1/auth/resend-otp', { email: email.trim() })
      setResendCooldown(30)
      toast.success('A new OTP has been sent to your email.')
    } catch (resendError) {
      setError(
        resendError instanceof ApiError
          ? resendError.message
          : 'Could not resend the OTP. Please try again.',
      )
    } finally {
      setResending(false)
    }
  }

  const handleLogoUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0]
    event.target.value = ''

    if (!file) return

    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file for your store logo.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Store logo must be 5MB or smaller.')
      return
    }

    setError(null)
    setUploadingLogo(true)

    try {
      const uploaded = await uploadFile<{ url: string; publicId: string }>(
        '/api/v1/seller/application/upload-logo',
        file,
      )
      setLogo(uploaded.url)
      toast.success('Logo uploaded')
    } catch (uploadError) {
      setError(
        uploadError instanceof ApiError
          ? uploadError.message
          : 'Could not upload the logo. Please try again.',
      )
    } finally {
      setUploadingLogo(false)
    }
  }

  const submitStoreInfo = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)

    if (storeName.trim().length < 2) {
      setError('Store name must be at least 2 characters.')
      return
    }

    if (!storeCategoryId) {
      setError('Please choose a store category.')
      return
    }

    goToStep(4)
  }

  const submitBusinessDetails = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)

    if (!/^[0-9+\-\s]{6,20}$/.test(contactNumber.trim())) {
      setError('Please enter a valid phone number.')
      return
    }

    if (address.trim().length < 5) {
      setError('Please enter your full store address.')
      return
    }

    if (registrationNumber.trim().length < 3) {
      setError('Please enter your trade license number.')
      return
    }

    if (nidNumber.trim().length < 6) {
      setError('Please enter a valid NID number.')
      return
    }

    goToStep(5)
  }

  const submitApplication = async () => {
    setError(null)

    if (!agreedToTerms) {
      setError('Please accept the terms and seller guidelines to continue.')
      return
    }

    setSubmitting(true)

    try {
      const application = await api.post<SellerApplication>(
        '/api/v1/seller/apply',
        {
          storeName: storeName.trim(),
          description: description.trim() || undefined,
          ...(logo ? { logo } : {}),
          storeCategoryId,
          contactNumber: contactNumber.trim(),
          address: address.trim(),
          registrationNumber: registrationNumber.trim(),
          nidNumber: nidNumber.trim(),
        },
      )
      onSubmitted(application)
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

  const selectedCategory = categories.find(
    (category) => category.id === storeCategoryId,
  )
  const displayName = user?.name ?? fullName.trim()
  const displayEmail = user?.email ?? email.trim()

  const renderError = () =>
    error ? (
      <p
        role="alert"
        className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive"
      >
        {error}
      </p>
    ) : null

  return (
    <section className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <LinkBack onCancel={user ? onCancel : undefined} />
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Seller registration
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Complete the steps below to submit your seller application.
          </p>
        </div>
        <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          Step {step} of 5
        </span>
      </div>

      <ol className="mt-6 flex items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {wizardSteps.map((item, index) => {
          const completed = item.number < step
          const active = item.number === step

          return (
            <li
              key={item.number}
              className="flex min-w-0 flex-1 items-center gap-2"
            >
              <div
                className={cn(
                  'flex min-w-0 items-center gap-2 rounded-lg px-2 py-1.5',
                  active && 'bg-primary/10',
                )}
              >
                <span
                  className={cn(
                    'flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                    completed
                      ? 'bg-primary text-primary-foreground'
                      : active
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground',
                  )}
                >
                  {completed ? <Check className="size-4" /> : item.number}
                </span>
                <span
                  className={cn(
                    'hidden truncate text-xs font-medium sm:block',
                    active || completed
                      ? 'text-foreground'
                      : 'text-muted-foreground',
                  )}
                >
                  {item.title}
                </span>
              </div>
              {index < wizardSteps.length - 1 ? (
                <span
                  className={cn(
                    'h-px min-w-3 flex-1',
                    completed ? 'bg-primary' : 'bg-border',
                  )}
                />
              ) : null}
            </li>
          )
        })}
      </ol>

      <Card className="mt-6 p-5 sm:p-7">
        {step === 1 ? (
          <form onSubmit={submitAccount} className="space-y-5">
            <div>
              <div className="flex items-center gap-2">
                <UserRound className="size-5 text-primary" />
                <h2 className="text-lg font-semibold">Account information</h2>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                Create the account you will use to manage your store. You will
                verify your email in the next step.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="seller-full-name">Full name</Label>
              <Input
                id="seller-full-name"
                autoComplete="name"
                required
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                placeholder="Your full name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="seller-email">Email</Label>
              <Input
                id="seller-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="seller-password">Password</Label>
                <PasswordInput
                  id="seller-password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="At least 8 characters"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="seller-confirm-password">
                  Confirm password
                </Label>
                <PasswordInput
                  id="seller-confirm-password"
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Repeat your password"
                />
              </div>
            </div>

            {renderError()}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-muted-foreground">
                Already have an account?{' '}
                <a
                  href="/login?redirect=/become-seller"
                  className="font-medium text-primary hover:underline"
                >
                  Sign in
                </a>
              </p>
              <Button type="submit" disabled={accountSubmitting}>
                {accountSubmitting ? 'Creating account…' : 'Continue'}
                <ArrowRight className="size-4" />
              </Button>
            </div>
          </form>
        ) : null}

        {step === 2 ? (
          <form onSubmit={verifyOtp} className="space-y-5">
            <div>
              <div className="flex items-center gap-2">
                <Mail className="size-5 text-primary" />
                <h2 className="text-lg font-semibold">Verify your email</h2>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                We sent a 6-digit OTP to{' '}
                <span className="font-medium text-foreground">
                  {email.trim()}
                </span>
                . Enter it below to verify your email address. The code is
                valid for 2 minutes.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="seller-otp">OTP</Label>
              <Input
                id="seller-otp"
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
                className="max-w-xs tracking-[0.5em]"
              />
            </div>

            {renderError()}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => void resendOtp()}
                disabled={resending || resendCooldown > 0}
                className="text-sm font-medium text-primary hover:underline disabled:cursor-not-allowed disabled:opacity-50"
              >
                {resending
                  ? 'Sending…'
                  : resendCooldown > 0
                    ? `Resend OTP in ${resendCooldown}s`
                    : 'Resend OTP'}
              </button>
              <Button type="submit" disabled={verifying}>
                {verifying ? 'Verifying…' : 'Verify email & continue'}
                <ArrowRight className="size-4" />
              </Button>
            </div>
          </form>
        ) : null}

        {step === 3 ? (
          <form onSubmit={submitStoreInfo} className="space-y-5">
            <div>
              <div className="flex items-center gap-2">
                <Store className="size-5 text-primary" />
                <h2 className="text-lg font-semibold">Store information</h2>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                Tell customers about your store. This information appears on
                your public seller profile.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="store-name">Store name</Label>
              <Input
                id="store-name"
                required
                value={storeName}
                onChange={(event) => setStoreName(event.target.value)}
                placeholder="Fresh Bazar"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="store-description">
                Description <span className="text-muted-foreground">(optional)</span>
              </Label>
              <Textarea
                id="store-description"
                rows={3}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="What does your store sell? e.g. fresh vegetables, fruits and daily groceries."
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="store-category">Store category</Label>
                <select
                  id="store-category"
                  value={storeCategoryId}
                  onChange={(event) => setStoreCategoryId(event.target.value)}
                  disabled={loadingCategories}
                  required
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-50"
                >
                  <option value="">
                    {loadingCategories
                      ? 'Loading categories…'
                      : 'Select a store category'}
                  </option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-muted-foreground">
                  Choose the category that best describes your main products.
                </p>
              </div>

              <div className="space-y-2">
                <Label>
                  Store logo{' '}
                  <span className="text-muted-foreground">(optional)</span>
                </Label>
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(event) => void handleLogoUpload(event)}
                />
                <div className="flex items-center gap-3">
                  <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted">
                    {logo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={logo}
                        alt="Store logo preview"
                        className="h-full w-full object-contain p-1"
                      />
                    ) : (
                      <ImageIcon className="size-5 text-muted-foreground" />
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={uploadingLogo}
                      onClick={() => logoInputRef.current?.click()}
                    >
                      {uploadingLogo ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <Upload className="size-4" />
                      )}
                      {uploadingLogo
                        ? 'Uploading…'
                        : logo
                          ? 'Change logo'
                          : 'Upload logo'}
                    </Button>
                    {logo ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        disabled={uploadingLogo}
                        onClick={() => setLogo('')}
                      >
                        <X className="size-4" />
                        Remove
                      </Button>
                    ) : null}
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">
                  Square image recommended (PNG/JPG, max 5MB).
                </p>
              </div>
            </div>

            {renderError()}

            <div className="flex flex-wrap items-center justify-between gap-3">
              {user ? (
                <Button type="button" variant="ghost" onClick={onCancel}>
                  <ArrowLeft className="size-4" />
                  Back to overview
                </Button>
              ) : (
                <span className="text-xs text-muted-foreground">
                  Signed in as {displayEmail}
                </span>
              )}
              <Button type="submit" disabled={uploadingLogo}>
                Continue
                <ArrowRight className="size-4" />
              </Button>
            </div>
          </form>
        ) : null}

        {step === 4 ? (
          <form onSubmit={submitBusinessDetails} className="space-y-5">
            <div>
              <div className="flex items-center gap-2">
                <Building2 className="size-5 text-primary" />
                <h2 className="text-lg font-semibold">
                  Contact &amp; business details
                </h2>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                These details are used for verification and to contact you
                about your store.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="store-phone">Phone number</Label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="store-phone"
                    type="tel"
                    required
                    value={contactNumber}
                    onChange={(event) => setContactNumber(event.target.value)}
                    placeholder="01712345678"
                    className="pl-9"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="store-trade-license">
                  Trade license number
                </Label>
                <div className="relative">
                  <FileText className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="store-trade-license"
                    required
                    value={registrationNumber}
                    onChange={(event) =>
                      setRegistrationNumber(event.target.value)
                    }
                    placeholder="TRAD-123456"
                    className="pl-9"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="store-address">Store address</Label>
              <div className="relative">
                <MapPin className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground" />
                <Textarea
                  id="store-address"
                  rows={2}
                  required
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  placeholder="House / road, area, city"
                  className="pl-9"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="store-nid">NID number</Label>
              <Input
                id="store-nid"
                required
                value={nidNumber}
                onChange={(event) => setNidNumber(event.target.value)}
                placeholder="1990123456789"
              />
              <p className="text-xs text-muted-foreground">
                Used only for identity verification by our admin team.
              </p>
            </div>

            {renderError()}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => goToStep(3)}
              >
                <ArrowLeft className="size-4" />
                Back
              </Button>
              <Button type="submit">
                Continue to review
                <ArrowRight className="size-4" />
              </Button>
            </div>
          </form>
        ) : null}

        {step === 5 ? (
          <div className="space-y-5">
            <div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="size-5 text-primary" />
                <h2 className="text-lg font-semibold">Review &amp; submit</h2>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                Please review your information before submitting it to our
                admin team for verification.
              </p>
            </div>

            <div className="space-y-3">
              <div className="rounded-lg border p-4">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-sm font-semibold">Account</h3>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-primary">
                    <Check className="size-3.5" />
                    Email verified
                  </span>
                </div>
                <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-muted-foreground">Full name</dt>
                    <dd className="font-medium">{displayName}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Email</dt>
                    <dd className="font-medium break-all">{displayEmail}</dd>
                  </div>
                </dl>
              </div>

              <div className="rounded-lg border p-4">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-sm font-semibold">Store information</h3>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => goToStep(3)}
                  >
                    Edit
                  </Button>
                </div>
                <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-muted-foreground">Store name</dt>
                    <dd className="font-medium">{storeName.trim()}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">
                      Store category
                    </dt>
                    <dd className="font-medium">
                      {selectedCategory?.name ?? '—'}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs text-muted-foreground">
                      Description
                    </dt>
                    <dd className="font-medium">
                      {description.trim() || '—'}
                    </dd>
                  </div>
                  {logo ? (
                    <div>
                      <dt className="text-xs text-muted-foreground">Logo</dt>
                      <dd className="mt-1">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={logo}
                          alt="Store logo"
                          className="size-14 rounded-lg border object-contain p-1"
                        />
                      </dd>
                    </div>
                  ) : null}
                </dl>
              </div>

              <div className="rounded-lg border p-4">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-sm font-semibold">
                    Contact &amp; business details
                  </h3>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => goToStep(4)}
                  >
                    Edit
                  </Button>
                </div>
                <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-muted-foreground">Phone</dt>
                    <dd className="font-medium">{contactNumber.trim()}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">
                      Trade license
                    </dt>
                    <dd className="font-medium">
                      {registrationNumber.trim()}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs text-muted-foreground">Address</dt>
                    <dd className="font-medium">{address.trim()}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">NID</dt>
                    <dd className="font-medium">{nidNumber.trim()}</dd>
                  </div>
                </dl>
              </div>
            </div>

            <label className="flex cursor-pointer items-start gap-3 rounded-lg border p-4 text-sm">
              <input
                type="checkbox"
                checked={agreedToTerms}
                onChange={(event) => setAgreedToTerms(event.target.checked)}
                className="mt-0.5 size-4 shrink-0 cursor-pointer rounded border-input accent-foreground"
              />
              <span className="text-muted-foreground">
                I confirm that the information provided is accurate and I agree
                to the Sobji Bazar{' '}
                <span className="font-medium text-foreground">
                  terms &amp; conditions
                </span>{' '}
                and seller guidelines.
              </span>
            </label>

            {renderError()}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => goToStep(4)}
                disabled={submitting}
              >
                <ArrowLeft className="size-4" />
                Back
              </Button>
              <Button
                type="button"
                disabled={submitting || !agreedToTerms}
                onClick={() => void submitApplication()}
              >
                {submitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Submitting…
                  </>
                ) : (
                  <>
                    Submit application
                    <ArrowRight className="size-4" />
                  </>
                )}
              </Button>
            </div>
          </div>
        ) : null}
      </Card>
    </section>
  )
}

function LinkBack({ onCancel }: { onCancel?: () => void }) {
  return (
    <div className="mb-4 flex items-center gap-3 text-sm">
      {onCancel ? (
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
        >
          <ArrowLeft className="size-4" />
          Benefits &amp; FAQ
        </button>
      ) : (
        <a
          href="/"
          className="font-semibold text-primary hover:underline"
        >
          Sobji Bazar
        </a>
      )}
    </div>
  )
}
