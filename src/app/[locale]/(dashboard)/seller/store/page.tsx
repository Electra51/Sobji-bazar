'use client'

import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import PageHeader from '@/components/dashboard/PageHeader'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { ApiError, api, formatPrice } from '@/lib/api'
import type { SellerProfile } from '@/types/api'

function StoreForm({
  profile,
  onUpdated,
}: {
  profile: SellerProfile
  onUpdated: (profile: SellerProfile) => void
}) {
  const t = useTranslations('sellerPages')
  const [name, setName] = useState(profile.name)
  const [description, setDescription] = useState(profile.description ?? '')
  const [contactNumber, setContactNumber] = useState(
    profile.contactNumber ?? '',
  )
  const [address, setAddress] = useState(profile.address ?? '')
  const [logo, setLogo] = useState(profile.logo ?? '')
  const [banner, setBanner] = useState(profile.banner ?? '')
  const [minOrderAmount, setMinOrderAmount] = useState(
    String(profile.minOrderAmount ?? 0),
  )
  const [vacationMode, setVacationMode] = useState(profile.vacationMode)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      const updated = await api.patch<SellerProfile>('/api/v1/seller/me', {
        name: name.trim(),
        description: description.trim() || undefined,
        contactNumber: contactNumber.trim() || undefined,
        address: address.trim() || undefined,
        logo: logo.trim() || undefined,
        banner: banner.trim() || undefined,
        minOrderAmount: Number(minOrderAmount) || 0,
        vacationMode,
      })

      onUpdated(updated)
      toast.success(t('store.updateSuccess'))
    } catch (submitError) {
      setError(
        submitError instanceof ApiError
          ? submitError.message
          : t('store.updateError'),
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <Card className="space-y-4 p-5">
        <h2 className="font-semibold">{t('store.storeProfile')}</h2>

        <div className="space-y-2">
          <Label htmlFor="store-name">{t('store.storeName')}</Label>
          <Input
            id="store-name"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="store-description">
            {t('store.description')}
          </Label>
          <Textarea
            id="store-description"
            rows={3}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="store-contact">
              {t('store.contactNumber')}
            </Label>
            <Input
              id="store-contact"
              value={contactNumber}
              onChange={(event) => setContactNumber(event.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="store-minOrder">{t('store.minOrder')}</Label>
            <Input
              id="store-minOrder"
              type="number"
              min="0"
              step="1"
              value={minOrderAmount}
              onChange={(event) => setMinOrderAmount(event.target.value)}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="store-address">{t('store.storeAddress')}</Label>
          <Textarea
            id="store-address"
            rows={2}
            value={address}
            onChange={(event) => setAddress(event.target.value)}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="store-logo">{t('store.logoUrl')}</Label>
            <Input
              id="store-logo"
              value={logo}
              onChange={(event) => setLogo(event.target.value)}
              placeholder="https://…"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="store-banner">{t('store.bannerUrl')}</Label>
            <Input
              id="store-banner"
              value={banner}
              onChange={(event) => setBanner(event.target.value)}
              placeholder="https://…"
            />
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={vacationMode}
            onChange={(event) => setVacationMode(event.target.checked)}
          />
          {t('store.vacationModeLabel')}
        </label>

        {error ? (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        ) : null}

        <Button type="submit" disabled={submitting}>
          {submitting ? t('store.saving') : t('store.saveChanges')}
        </Button>
      </Card>
    </form>
  )
}

export default function SellerStorePage() {
  const t = useTranslations('sellerPages')
  const [profile, setProfile] = useState<SellerProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    api
      .get<SellerProfile>('/api/v1/seller/me')
      .then((data) => {
        if (active) setProfile(data)
      })
      .catch((error) => {
        if (active) {
          toast.error(
            error instanceof ApiError
              ? error.message
              : t('store.loadError'),
          )
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [t])

  if (loading) {
    return <div className="h-96 animate-pulse rounded-xl bg-muted" />
  }

  if (!profile) {
    return (
      <Card className="p-6 text-sm text-muted-foreground">
        {t('store.notFound')}
      </Card>
    )
  }

  return (
    <div>
      <PageHeader
        title={t('store.title')}
        description={t('store.description')}
      />

      <div className="grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">
        <StoreForm profile={profile} onUpdated={setProfile} />

        <div className="space-y-4">
          <Card className="space-y-3 p-5 text-sm">
            <h2 className="font-semibold">{t('store.storeStatus')}</h2>
            <div className="flex justify-between">
              <span className="text-muted-foreground">
                {t('store.active')}
              </span>
              <span className="font-medium">
                {profile.isActive ? t('store.yes') : t('store.no')}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">
                {t('store.vacationMode')}
              </span>
              <span className="font-medium">
                {profile.vacationMode ? t('store.on') : t('store.off')}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">
                {t('store.commission')}
              </span>
              <span className="font-medium">
                {profile.commissionRate}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">
                {t('store.averageRating')}
              </span>
              <span className="font-medium">
                {profile.averageRating
                  ? profile.averageRating.toFixed(1)
                  : '—'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">
                {t('store.minimumOrder')}
              </span>
              <span className="font-medium">
                {formatPrice(profile.minOrderAmount)}
              </span>
            </div>
          </Card>

          <Card className="p-5 text-sm text-muted-foreground">
            {t('store.reviewNote')}
          </Card>
        </div>
      </div>
    </div>
  )
}
