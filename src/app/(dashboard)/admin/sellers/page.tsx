'use client'

import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import EmptyState from '@/components/dashboard/EmptyState'
import PageHeader from '@/components/dashboard/PageHeader'
import StatusBadge from '@/components/orders/StatusBadge'
import { Card } from '@/components/ui/card'
import { ApiError, api } from '@/lib/api'
import type { SellerProfile } from '@/types/api'

export default function AdminSellersPage() {
  const [sellers, setSellers] = useState<SellerProfile[]>([])
  const [loading, setLoading] = useState(true)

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

  return (
    <div>
      <PageHeader
        title="Sellers"
        description="All approved stores on the platform."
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
                    <td className="px-4 py-3">{seller.commissionRate}%</td>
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
