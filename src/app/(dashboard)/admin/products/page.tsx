'use client'

import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'

import EmptyState from '@/components/dashboard/EmptyState'
import PageHeader from '@/components/dashboard/PageHeader'
import StatusBadge from '@/components/orders/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ApiError, api, priceRange } from '@/lib/api'
import type { Paginated, Product } from '@/types/api'

const statusOptions = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: '', label: 'All' },
]

export default function AdminProductsPage() {
  const [status, setStatus] = useState('PENDING')
  const [page, setPage] = useState(1)
  const [data, setData] = useState<Paginated<Product> | null>(null)
  const [loading, setLoading] = useState(true)
  const [pendingId, setPendingId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)

    const query = new URLSearchParams({
      page: String(page),
      limit: '10',
    })

    if (status) query.set('status', status)

    try {
      setData(
        await api.get<Paginated<Product>>(
          `/api/v1/product/admin?${query.toString()}`,
        ),
      )
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : 'Could not load products.',
      )
    } finally {
      setLoading(false)
    }
  }, [page, status])

  useEffect(() => {
    void load()
  }, [load])

  const approve = async (productId: string) => {
    setPendingId(productId)

    try {
      await api.patch(`/api/v1/product/admin/${productId}/approve`)
      toast.success('Product approved')
      await load()
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : 'Could not approve the product.',
      )
    } finally {
      setPendingId(null)
    }
  }

  const reject = async (productId: string) => {
    const reason = window.prompt('Reason for rejection')
    if (reason === null) return

    if (reason.trim().length < 3) {
      toast.error('Please provide a reason (at least 3 characters).')
      return
    }

    setPendingId(productId)

    try {
      await api.patch(`/api/v1/product/admin/${productId}/reject`, {
        reason: reason.trim(),
      })
      toast.success('Product rejected')
      await load()
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : 'Could not reject the product.',
      )
    } finally {
      setPendingId(null)
    }
  }

  return (
    <div>
      <PageHeader
        title="Products"
        description="Approve seller submissions or send them back with a reason."
      />

      <div className="mb-4 flex flex-wrap gap-2">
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

      {loading ? (
        <div className="h-72 animate-pulse rounded-xl bg-muted" />
      ) : !data?.items.length ? (
        <EmptyState
          title="No products found"
          description="Products matching this filter will appear here."
        />
      ) : (
        <>
          <div className="space-y-3">
            {data.items.map((product) => (
              <Card key={product.id} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{product.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {product.seller.name} · {product.category.name}
                    </p>
                  </div>
                  <StatusBadge status={product.status} />
                </div>

                {product.description ? (
                  <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                    {product.description}
                  </p>
                ) : null}

                <div className="mt-3 flex flex-wrap gap-4 text-sm">
                  <p>
                    <span className="text-muted-foreground">Price:</span>{' '}
                    {priceRange(product.minPrice, product.maxPrice)}
                  </p>
                  <p>
                    <span className="text-muted-foreground">
                      Variants:
                    </span>{' '}
                    {product.variants.length}
                  </p>
                  <p>
                    <span className="text-muted-foreground">
                      Submitted:
                    </span>{' '}
                    {new Date(product.createdAt).toLocaleDateString()}
                  </p>
                </div>

                {product.rejectionReason ? (
                  <p className="mt-2 text-sm text-destructive">
                    Rejection: {product.rejectionReason}
                  </p>
                ) : null}

                {product.status !== 'APPROVED' ? (
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      disabled={pendingId === product.id}
                      onClick={() => void approve(product.id)}
                    >
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-destructive hover:text-destructive"
                      disabled={pendingId === product.id}
                      onClick={() => void reject(product.id)}
                    >
                      Reject
                    </Button>
                  </div>
                ) : null}
              </Card>
            ))}
          </div>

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
