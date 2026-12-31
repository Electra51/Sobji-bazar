'use client'

import { useCallback, useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import toast from 'react-hot-toast'

import AddressForm from '@/components/address/AddressForm'
import PageHeader from '@/components/dashboard/PageHeader'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ApiError, api } from '@/lib/api'
import type { Address, AddressInput } from '@/types/api'

export default function AddressesPage() {
  const t = useTranslations('account')
  const td = useTranslations('dashboardShared')
  const ta = useTranslations('address')
  const [addresses, setAddresses] = useState<Address[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)

  const loadAddress = useCallback(async () => {
    setLoading(true)

    try {
      const data = await api.get<Address[]>('/api/v1/address')
      const primary = data[0] ?? null
      setAddresses(primary ? [primary] : [])

      if (!primary) {
        setShowForm(true)
      }
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : td('addresses.loadError'),
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadAddress()
  }, [loadAddress])

  const handleSave = async (payload: AddressInput) => {
    const existing = addresses[0]
    const saved = existing
      ? await api.patch<Address>(`/api/v1/address/${existing.id}`, payload)
      : await api.post<Address>('/api/v1/address', payload)

    setAddresses([saved])
    setShowForm(false)
    toast.success(existing ? t('addressUpdated') : t('addressSaved'))
  }

  const savedAddress = addresses[0] ?? null

  return (
    <div className="max-w-2xl">
      <PageHeader
        title={t('addressTitle')}
        description={t('addressDesc')}
      />

      {loading ? (
        <div className="h-48 animate-pulse rounded-xl bg-muted" />
      ) : showForm ? (
        <Card className="p-5">
          <AddressForm
            onSubmit={handleSave}
            onCancel={savedAddress ? () => setShowForm(false) : undefined}
            submitLabel={savedAddress ? ta('save') : ta('save')}
            initialValue={
              savedAddress
                ? {
                    fullName: savedAddress.fullName,
                    phone: savedAddress.phone,
                    addressLine1: savedAddress.addressLine1,
                    city: savedAddress.city,
                    state: savedAddress.state ?? undefined,
                    postalCode: savedAddress.postalCode ?? undefined,
                  }
                : null
            }
          />
        </Card>
      ) : savedAddress ? (
        <Card className="p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="text-sm">
              <p className="font-medium">{savedAddress.fullName}</p>
              <p className="mt-1 text-muted-foreground">
                {savedAddress.phone}
              </p>
              <p className="text-muted-foreground">
                {[
                  savedAddress.addressLine1,
                  savedAddress.addressLine2,
                  savedAddress.city,
                  savedAddress.state,
                  savedAddress.postalCode,
                ]
                  .filter(Boolean)
                  .join(', ')}
              </p>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowForm(true)}
            >
              {t('editAddress')}
            </Button>
          </div>
        </Card>
      ) : (
        <Card className="p-6 text-center text-sm text-muted-foreground">
          {td('addresses.noAddress')}
        </Card>
      )}
    </div>
  )
}
