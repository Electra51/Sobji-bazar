'use client'

import { type FormEvent, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { AddressInput } from '@/types/api'

interface AddressFormState {
  label: string
  fullName: string
  phone: string
  addressLine1: string
  addressLine2: string
  city: string
  state: string
  postalCode: string
  isDefault: boolean
}

const emptyForm: AddressFormState = {
  label: '',
  fullName: '',
  phone: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  state: '',
  postalCode: '',
  isDefault: false,
}

interface AddressFormProps {
  onSubmit: (payload: AddressInput) => Promise<void>
  onCancel?: () => void
  submitLabel?: string
}

export default function AddressForm({
  onSubmit,
  onCancel,
  submitLabel = 'Save address',
}: AddressFormProps) {
  const [form, setForm] = useState<AddressFormState>(emptyForm)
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
        label: form.label.trim() || undefined,
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        addressLine1: form.addressLine1.trim(),
        addressLine2: form.addressLine2.trim() || undefined,
        city: form.city.trim(),
        state: form.state.trim() || undefined,
        postalCode: form.postalCode.trim() || undefined,
        isDefault: form.isDefault,
      })
      setForm(emptyForm)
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
          <Label htmlFor="address-label">Label (optional)</Label>
          <Input
            id="address-label"
            value={form.label}
            onChange={(event) => updateField('label', event.target.value)}
            placeholder="Home, Office…"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="address-fullName">Full name</Label>
          <Input
            id="address-fullName"
            required
            value={form.fullName}
            onChange={(event) => updateField('fullName', event.target.value)}
            placeholder="Recipient name"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="address-phone">Phone</Label>
        <Input
          id="address-phone"
          required
          value={form.phone}
          onChange={(event) => updateField('phone', event.target.value)}
          placeholder="01712345678"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="address-line1">Address line 1</Label>
        <Input
          id="address-line1"
          required
          value={form.addressLine1}
          onChange={(event) =>
            updateField('addressLine1', event.target.value)
          }
          placeholder="House / road"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="address-line2">Address line 2 (optional)</Label>
        <Input
          id="address-line2"
          value={form.addressLine2}
          onChange={(event) =>
            updateField('addressLine2', event.target.value)
          }
          placeholder="Apartment, floor…"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="address-city">City</Label>
          <Input
            id="address-city"
            required
            value={form.city}
            onChange={(event) => updateField('city', event.target.value)}
            placeholder="Dhaka"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="address-state">State (optional)</Label>
          <Input
            id="address-state"
            value={form.state}
            onChange={(event) => updateField('state', event.target.value)}
            placeholder="Dhaka"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="address-postalCode">Postal code (optional)</Label>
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

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={form.isDefault}
          onChange={(event) =>
            updateField('isDefault', event.target.checked)
          }
        />
        Set as default address
      </label>

      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Saving…' : submitLabel}
        </Button>
        {onCancel ? (
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        ) : null}
      </div>
    </form>
  )
}
