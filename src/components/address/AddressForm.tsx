'use client'

import { type FormEvent, useState } from 'react'
import { useTranslations } from 'next-intl'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { AddressInput } from '@/types/api'

interface AddressFormState {
  fullName: string
  phone: string
  addressLine1: string
  city: string
  state: string
  postalCode: string
}

const buildInitialForm = (initial?: AddressInput | null): AddressFormState => ({
  fullName: initial?.fullName ?? '',
  phone: initial?.phone ?? '',
  addressLine1: initial?.addressLine1 ?? '',
  city: initial?.city ?? '',
  state: initial?.state ?? '',
  postalCode: initial?.postalCode ?? '',
})

interface AddressFormProps {
  onSubmit: (payload: AddressInput) => Promise<void>
  onCancel?: () => void
  submitLabel?: string
  initialValue?: AddressInput | null
}

export default function AddressForm({
  onSubmit,
  onCancel,
  submitLabel = 'Save address',
  initialValue,
}: AddressFormProps) {
  const t = useTranslations('address')
  const [form, setForm] = useState<AddressFormState>(() =>
    buildInitialForm(initialValue),
  )
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const updateField = <K extends keyof AddressFormState>(
    field: K,
    value: AddressFormState[K],
  ) => {
    setForm((current) => ({ ...current, [field]: value }))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      await onSubmit({
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        addressLine1: form.addressLine1.trim(),
        city: form.city.trim(),
        state: form.state.trim() || undefined,
        postalCode: form.postalCode.trim() || undefined,
      })
      setForm(buildInitialForm(initialValue))
    } catch (formError) {
      setError(
        formError instanceof Error
          ? formError.message
          : 'Could not save the address.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="address-fullName">{t('fullName')}</Label>
          <Input
            id="address-fullName"
            required
            value={form.fullName}
            onChange={(event) => updateField('fullName', event.target.value)}
            placeholder={t('recipientName')}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="address-phone">{t('phone')}</Label>
          <Input
            id="address-phone"
            required
            value={form.phone}
            onChange={(event) => updateField('phone', event.target.value)}
            placeholder="01712345678"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="address-line1">{t('address')}</Label>
        <Input
          id="address-line1"
          required
          value={form.addressLine1}
          onChange={(event) =>
            updateField('addressLine1', event.target.value)
          }
          placeholder={t('addressPlaceholder')}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="address-city">{t('city')}</Label>
          <Input
            id="address-city"
            required
            value={form.city}
            onChange={(event) => updateField('city', event.target.value)}
            placeholder="Dhaka"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="address-state">{t('state')}</Label>
          <Input
            id="address-state"
            value={form.state}
            onChange={(event) => updateField('state', event.target.value)}
            placeholder="Dhaka"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="address-postalCode">{t('postalCode')}</Label>
          <Input
            id="address-postalCode"
            value={form.postalCode}
            onChange={(event) =>
              updateField('postalCode', event.target.value)
            }
            placeholder="1216"
          />
        </div>
      </div>

      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={submitting}>
          {submitting ? t('saving') : submitLabel}
        </Button>
        {onCancel ? (
          <Button type="button" variant="ghost" onClick={onCancel}>
            {t('cancel')}
          </Button>
        ) : null}
      </div>
    </form>
  )
}
