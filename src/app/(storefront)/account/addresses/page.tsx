'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import AddressForm from '@/components/address/AddressForm'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ApiError, api } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import type { Address, AddressInput } from '@/types/api'

export default function AddressesPage() {
  const { user, loading: authLoading } = useAuth()

  const [addresses, setAddresses] = useState<Address[]>([])
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [pendingId, setPendingId] = useState<string | null>(null)

  const loadAddresses = useCallback(async () => {
    setLoading(true)

    try {
      setAddresses(await api.get<Address[]>('/api/v1/address'))
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : 'Could not load your addresses.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (user && user.role !== 'ADMIN') {
      void loadAddresses()
    }
  }, [user, loadAddresses])

  const handleCreate = async (payload: AddressInput) => {
    await api.post<Address>('/api/v1/address', payload)
    toast.success('Address added')
    setShowForm(false)
    await loadAddresses()
  }

  const handleSetDefault = async (addressId: string) => {
    setPendingId(addressId)

    try {
      await api.patch<Address>(`/api/v1/address/${addressId}/default`)
      toast.success('Default address updated')
      await loadAddresses()
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : 'Could not update the default address.',
      )
    } finally {
      setPendingId(null)
    }
  }

  const handleDelete = async (addressId: string) => {
    if (!window.confirm('Delete this address?')) return

    setPendingId(addressId)

    try {
      await api.delete(`/api/v1/address/${addressId}`)
      toast.success('Address deleted')
      await loadAddresses()
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : 'Could not delete the address.',
      )
    } finally {
      setPendingId(null)
    }
  }

  if (authLoading) {
    return (
      <section className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-8 w-40 animate-pulse rounded bg-muted" />
        <div className="mt-6 h-48 animate-pulse rounded-xl bg-muted" />
      </section>
    )
  }

  if (!user) {
    return (
      <section className="mx-auto w-full max-w-md px-4 py-16 sm:px-6 lg:px-8">
        <Card className="p-6 text-center">
          <h1 className="text-xl font-semibold">Sign in required</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Please sign in to manage your delivery addresses.
          </p>
          <Button asChild className="mt-5">
            <Link href="/login?redirect=/account/addresses">Sign in</Link>
          </Button>
        </Card>
      </section>
    )
  }

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Addresses</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage where your groceries should be delivered.
          </p>
        </div>
        <Button
          variant={showForm ? 'ghost' : 'default'}
          onClick={() => setShowForm((current) => !current)}
        >
          {showForm ? 'Close' : 'Add address'}
        </Button>
      </div>

      {showForm ? (
        <Card className="mt-6 p-5">
          <AddressForm
            onSubmit={handleCreate}
            onCancel={() => setShowForm(false)}
            submitLabel="Add address"
          />
        </Card>
      ) : null}

      {loading ? (
        <div className="mt-6 h-40 animate-pulse rounded-xl bg-muted" />
      ) : addresses.length === 0 ? (
        <Card className="mt-6 p-6 text-center text-sm text-muted-foreground">
          No saved addresses yet. Add one to make checkout faster.
        </Card>
      ) : (
        <div className="mt-6 space-y-3">
          {addresses.map((address) => (
            <Card key={address.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="text-sm">
                  <p className="flex flex-wrap items-center gap-2 font-medium">
                    {address.label ?? address.fullName}
                    {address.isDefault ? (
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                        Default
                      </span>
                    ) : null}
                  </p>
                  <p className="mt-1 text-muted-foreground">
                    {address.fullName} · {address.phone}
                  </p>
                  <p className="text-muted-foreground">
                    {[
                      address.addressLine1,
                      address.addressLine2,
                      address.city,
                      address.state,
                      address.postalCode,
                    ]
                      .filter(Boolean)
                      .join(', ')}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {!address.isDefault ? (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={pendingId === address.id}
                      onClick={() => void handleSetDefault(address.id)}
                    >
                      Set default
                    </Button>
                  ) : null}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-destructive hover:text-destructive"
                    disabled={pendingId === address.id}
                    onClick={() => void handleDelete(address.id)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <div className="mt-8">
        <Button asChild variant="ghost">
          <Link href="/account">Back to account</Link>
        </Button>
      </div>
    </section>
  )
}
