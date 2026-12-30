'use client'

import Link from 'next/link'
import { type FormEvent, useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import EmptyState from '@/components/dashboard/EmptyState'
import PageHeader from '@/components/dashboard/PageHeader'
import StatusBadge from '@/components/orders/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { ApiError, api, formatPrice } from '@/lib/api'
import type { Order, Paginated } from '@/types/api'

const statusOptions = [
  { value: '', label: 'All' },
  { value: 'PLACED', label: 'Placed' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'PACKING', label: 'Packing' },
  { value: 'OUT_FOR_DELIVERY', label: 'Out for delivery' },
  { value: 'DELIVERED', label: 'Delivered' },
  { value: 'PARTIALLY_DELIVERED', label: 'Partially delivered' },
  { value: 'PARTIALLY_CANCELLED', label: 'Partially cancelled' },
  { value: 'CANCELLED', label: 'Cancelled' },
]

export default function AdminOrdersPage() {
  const [status, setStatus] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [data, setData] = useState<Paginated<Order> | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    setLoading(true)

    const query = new URLSearchParams({
      page: String(page),
      limit: '10',
    })

    if (status) query.set('status', status)
    if (search) query.set('search', search)

    api
      .get<Paginated<Order>>(`/api/v1/order/admin?${query.toString()}`)
      .then((result) => {
        if (active) setData(result)
      })
      .catch((error) => {
        if (active) {
          toast.error(
            error instanceof ApiError
              ? error.message
              : 'Could not load orders.',
          )
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [page, status, search])

  const applySearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSearch(searchInput.trim())
    setPage(1)
  }

  return (
    <div>
      <PageHeader
        title="Orders"
        description="All customer orders across every seller."
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {statusOptions.map((option) => (
          <Button
            key={option.value}
            size="sm"
            variant={status === option.value ? 'default' : 'outline'}
            onClick={() => {
              setStatus(option.value)
              setPage(1)
            }}
          >
            {option.label}
          </Button>
        ))}
      </div>

      <form className="mb-4 flex max-w-sm gap-2" onSubmit={applySearch}>
        <Input
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          placeholder="Search order number"
          aria-label="Search order number"
        />
        <Button type="submit" variant="outline">
          Search
        </Button>
      </form>

      {loading ? (
        <div className="h-72 animate-pulse rounded-xl bg-muted" />
      ) : !data?.items.length ? (
        <EmptyState
          title="No orders found"
          description="Orders matching these filters will appear here."
        />
      ) : (
        <>
          <Card className="overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-sm">
                <thead className="border-b bg-muted/50 text-left">
                  <tr>
                    <th className="px-4 py-3 font-medium">Order</th>
                    <th className="px-4 py-3 font-medium">Customer</th>
                    <th className="px-4 py-3 font-medium">Sellers</th>
                    <th className="px-4 py-3 font-medium">Items</th>
                    <th className="px-4 py-3 font-medium">Total</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 text-right font-medium">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((order) => {
                    const itemCount = order.sellerOrders.reduce(
                      (total, sellerOrder) =>
                        total +
                        sellerOrder.items.reduce(
                          (sum, item) => sum + item.quantity,
                          0,
                        ),
                      0,
                    )

                    return (
                      <tr
                        key={order.id}
                        className="border-b last:border-0"
                      >
                        <td className="px-4 py-3">
                          <p className="font-medium">
                            {order.orderNumber}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(order.placedAt).toLocaleString()}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <p>{order.customer?.name ?? '—'}</p>
                          <p className="text-xs text-muted-foreground">
                            {order.customer?.email}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          {order.sellerOrders
                            .map((sellerOrder) => sellerOrder.seller.name)
                            .join(', ')}
                        </td>
                        <td className="px-4 py-3">{itemCount}</td>
                        <td className="px-4 py-3">
                          {formatPrice(order.total)}
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={order.status} />
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button asChild size="sm" variant="outline">
                            <Link href={`/admin/orders/${order.id}`}>
                              View
                            </Link>
                          </Button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="mt-4 flex items-center justify-between text-sm">
            <p className="text-muted-foreground">
              Page {data.meta.page} of {Math.max(1, data.meta.totalPages)}
            </p>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
              >
                Previous
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={page >= data.meta.totalPages}
                onClick={() => setPage((current) => current + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
