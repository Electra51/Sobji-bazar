'use client'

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
      toast.success('Store settings updated')
    } catch (submitError) {
      setError(
        submitError instanceof ApiError
          ? submitError.message
          : 'Could not update the store.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <Card className="space-y-4 p-5">
        <h2 className="font-semibold">Store profile</h2>

        <div className="space-y-2">
          <Label htmlFor="store-name">Store name</Label>
          <Input
            id="store-name"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="store-description">Description</Label>
          <Textarea
            id="store-description"
            rows={3}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="store-contact">Contact number</Label>
            <Input
              id="store-contact"
              value={contactNumber}
              onChange={(event) => setContactNumber(event.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="store-minOrder">Minimum order (৳)</Label>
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
          <Label htmlFor="store-address">Store address</Label>
          <Textarea
            id="store-address"
            rows={2}
            value={address}
            onChange={(event) => setAddress(event.target.value)}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="store-logo">Logo URL</Label>
            <Input
              id="store-logo"
              value={logo}
              onChange={(event) => setLogo(event.target.value)}
              placeholder="https://…"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="store-banner">Banner URL</Label>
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
          Vacation mode (pause new orders)
        </label>

        {error ? (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        ) : null}

        <Button type="submit" disabled={submitting}>
          {submitting ? 'Saving…' : 'Save changes'}
        </Button>
      </Card>
    </form>
  )
}

export default function SellerStorePage() {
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
              : 'Could not load your store.',
          )
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  if (loading) {
    return <div className="h-96 animate-pulse rounded-xl bg-muted" />
  }

  if (!profile) {
    return (
      <Card className="p-6 text-sm text-muted-foreground">
        Store profile not found.
      </Card>
    )
  }

  return (
    <div>
      <PageHeader
        title="Store settings"
        description="Update the details customers see when they shop from you."
      />

      <div className="grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">
        <StoreForm profile={profile} onUpdated={setProfile} />

        <div className="space-y-4">
          <Card className="space-y-3 p-5 text-sm">
            <h2 className="font-semibold">Store status</h2>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Active</span>
              <span className="font-medium">
                {profile.isActive ? 'Yes' : 'No'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Vacation mode</span>
              <span className="font-medium">
                {profile.vacationMode ? 'On' : 'Off'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Commission</span>
              <span className="font-medium">
                {profile.commissionRate}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Average rating</span>
              <span className="font-medium">
                {profile.averageRating
                  ? profile.averageRating.toFixed(1)
                  : '—'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Minimum order</span>
              <span className="font-medium">
                {formatPrice(profile.minOrderAmount)}
              </span>
            </div>
          </Card>

          <Card className="p-5 text-sm text-muted-foreground">
            Product changes and new products are reviewed by an admin before
            they appear in the storefront.
          </Card>
        </div>
      </div>
    </div>
  )
}
