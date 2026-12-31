'use client'

import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import EmptyState from '@/components/dashboard/EmptyState'
import PageHeader from '@/components/dashboard/PageHeader'
import StatusBadge from '@/components/orders/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { ApiError, api } from '@/lib/api'
import type { SellerProfile } from '@/types/api'

export default function AdminSellersPage() {
  const [sellers, setSellers] = useState<SellerProfile[]>([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [commissionInput, setCommissionInput] = useState('')
  const [savingCommission, setSavingCommission] = useState(false)

  useEffect(() => {
    let active = true

    api
      .get<SellerProfile[]>('/api/v1/seller')
      .then((data) => {
        if (active) setSellers(data)
      })
      .catch((error) => {
        if (active) {
          toast.error(
            error instanceof ApiError
              ? error.message
              : 'Could not load sellers.',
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

  const startEditCommission = (seller: SellerProfile) => {
    setEditingId(seller.id)
    setCommissionInput(String(seller.commissionRate))
  }

  const saveCommission = async (seller: SellerProfile) => {
    const rate = Number(commissionInput)

    if (!Number.isFinite(rate) || rate < 0 || rate > 100) {
      toast.error('Commission rate must be between 0 and 100')
      return
    }

    setSavingCommission(true)

    try {
      const updated = await api.patch<SellerProfile>(`/api/v1/seller/${seller.id}`, {
        seller: { commissionRate: rate },
      })
      setSellers((current) =>
        current.map((item) => (item.id === seller.id ? updated : item)),
      )
      setEditingId(null)
      toast.success('Commission rate updated')
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : 'Could not update commission rate.',
      )
    } finally {
      setSavingCommission(false)
    }
  }

  return (
    <div>
      <PageHeader
        title="Sellers"
        description="All approved stores on the platform. Set the commission rate deducted from delivered orders."
      />

      {loading ? (
        <div className="h-72 animate-pulse rounded-xl bg-muted" />
      ) : sellers.length === 0 ? (
        <EmptyState title="No sellers yet" />
      ) : (
        <Card className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="border-b bg-muted/50 text-left">
                <tr>
                  <th className="px-4 py-3 font-medium">Store</th>
                  <th className="px-4 py-3 font-medium">Email</th>
                  <th className="px-4 py-3 font-medium">Contact</th>
                  <th className="px-4 py-3 font-medium">Rating</th>
                  <th className="px-4 py-3 font-medium">Commission</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {sellers.map((seller) => (
                  <tr key={seller.id} className="border-b last:border-0">
                    <td className="px-4 py-3">
                      <p className="font-medium">{seller.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {seller.address ?? 'No address'}
                      </p>
                    </td>
                    <td className="px-4 py-3">{seller.email}</td>
                    <td className="px-4 py-3">
                      {seller.contactNumber ?? '—'}
                    </td>
                    <td className="px-4 py-3">
                      {seller.averageRating
                        ? seller.averageRating.toFixed(1)
                        : '—'}
                    </td>
                    <td className="px-4 py-3">
                      {editingId === seller.id ? (
                        <div className="flex items-center gap-1.5">
                          <Input
                            type="number"
                            min={0}
                            max={100}
                            step="0.5"
                            value={commissionInput}
                            onChange={(event) =>
                              setCommissionInput(event.target.value)
                            }
                            className="h-8 w-20 text-xs"
                            aria-label={`Commission rate for ${seller.name}`}
                          />
                          <span className="text-xs text-muted-foreground">
                            %
                          </span>
                          <Button
                            size="sm"
                            className="h-8 px-2 text-xs"
                            disabled={savingCommission}
                            onClick={() => void saveCommission(seller)}
                          >
                            {savingCommission ? '…' : 'Save'}
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 px-2 text-xs"
                            onClick={() => setEditingId(null)}
                          >
                            Cancel
                          </Button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span>{seller.commissionRate}%</span>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-7 px-2 text-xs"
                            onClick={() => startEditCommission(seller)}
                          >
                            Edit
                          </Button>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge
                        status={
                          seller.isActive ? 'ACTIVE' : 'SUSPENDED'
                        }
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  )
}
