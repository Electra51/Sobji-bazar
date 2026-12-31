'use client'

import { type FormEvent, useCallback, useEffect, useState } from 'react'
import { CheckCircle2, Wallet } from 'lucide-react'
import toast from 'react-hot-toast'

import EmptyState from '@/components/dashboard/EmptyState'
import PageHeader from '@/components/dashboard/PageHeader'
import StatCard from '@/components/dashboard/StatCard'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ApiError, api, formatPrice } from '@/lib/api'
import type {
  AdminPayoutOverview,
  AdminPayoutSeller,
} from '@/types/api'

const methods = [
  { value: 'BKASH', label: 'bKash' },
  { value: 'NAGAD', label: 'Nagad' },
  { value: 'BANK', label: 'Bank transfer' },
  { value: 'CASH', label: 'Cash' },
  { value: 'MANUAL', label: 'Other / manual' },
]

const formatMethod = (value: string) =>
  methods.find((method) => method.value === value)?.label ?? value

export default function AdminPayoutsPage() {
  const [data, setData] = useState<AdminPayoutOverview | null>(null)
  const [loading, setLoading] = useState(true)
  const [payingSeller, setPayingSeller] = useState<AdminPayoutSeller | null>(
    null,
  )
  const [method, setMethod] = useState('BKASH')
  const [reference, setReference] = useState('')
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const loadOverview = useCallback(async () => {
    setLoading(true)

    try {
      setData(await api.get<AdminPayoutOverview>('/api/v1/payout/admin/overview'))
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : 'Could not load payout overview.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadOverview()
  }, [loadOverview])

  const openPayoutForm = (seller: AdminPayoutSeller) => {
    setPayingSeller(seller)
    setMethod('BKASH')
    setReference('')
    setNote('')
  }

  const submitPayout = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!payingSeller) return

    setSubmitting(true)

    try {
      await api.post('/api/v1/payout/admin/pay', {
        sellerId: payingSeller.id,
        method,
        reference: reference.trim() || undefined,
        note: note.trim() || undefined,
      })
      toast.success(
        `${formatPrice(payingSeller.eligibleAmount)} payout recorded for ${payingSeller.name}`,
      )
      setPayingSeller(null)
      await loadOverview()
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : 'Could not record the payout.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (loading && !data) {
    return (
      <div className="space-y-4">
        <div className="h-20 animate-pulse rounded-xl bg-muted" />
        <div className="grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="h-28 animate-pulse rounded-xl bg-muted"
            />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-xl bg-muted" />
      </div>
    )
  }

  if (!data) {
    return (
      <Card className="p-6 text-sm text-muted-foreground">
        Payout data is unavailable right now.
      </Card>
    )
  }

  const sellersWithEligible = data.sellers.filter(
    (seller) => seller.eligibleAmount > 0,
  )
  const totalEligibleOrders = data.sellers.reduce(
    (sum, seller) => sum + seller.eligibleOrders,
    0,
  )

  return (
    <div>
      <PageHeader
        title="Seller payouts"
        description="Settle delivered order earnings to sellers after platform commission. Payouts are processed on a weekly cycle."
        actions={
          <Button variant="outline" onClick={() => void loadOverview()}>
            Refresh
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Payable now"
          value={formatPrice(data.totals.eligibleAmount)}
          hint={`${totalEligibleOrders} delivered package${
            totalEligibleOrders === 1 ? '' : 's'
          } waiting for payout`}
          icon={Wallet}
        />
        <StatCard
          label="Paid out"
          value={formatPrice(data.totals.paidAmount)}
          hint={`${data.recentPayouts.length > 0 ? 'Recorded payouts' : 'No payouts yet'}`}
          icon={CheckCircle2}
        />
        <StatCard
          label="Sellers payable"
          value={sellersWithEligible.length}
          hint={`${data.sellers.length} total active stores`}
          icon={Wallet}
        />
      </div>

      {payingSeller ? (
        <Card className="mt-6 border-primary/30 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-semibold">Pay {payingSeller.name}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Releasing{' '}
                <span className="font-semibold text-foreground">
                  {formatPrice(payingSeller.eligibleAmount)}
                </span>{' '}
                for {payingSeller.eligibleOrders} delivered package
                {payingSeller.eligibleOrders === 1 ? '' : 's'}.
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setPayingSeller(null)}
            >
              Close
            </Button>
          </div>

          <form
            className="mt-4 grid gap-4 sm:grid-cols-2"
            onSubmit={submitPayout}
          >
            <div className="space-y-2">
              <Label htmlFor="payout-method">Payout method</Label>
              <select
                id="payout-method"
                value={method}
                onChange={(event) => setMethod(event.target.value)}
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                {methods.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="payout-reference">
                Transaction reference (optional)
              </Label>
              <Input
                id="payout-reference"
                value={reference}
                onChange={(event) => setReference(event.target.value)}
                placeholder="bKash TrxID / bank reference"
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="payout-note">Note (optional)</Label>
              <Input
                id="payout-note"
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Internal note about this payout"
              />
            </div>

            <div className="flex flex-wrap gap-2 sm:col-span-2">
              <Button type="submit" disabled={submitting}>
                {submitting
                  ? 'Recording…'
                  : `Confirm payout ${formatPrice(payingSeller.eligibleAmount)}`}
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setPayingSeller(null)}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      ) : null}

      <Card className="mt-6 overflow-hidden p-0">
        <div className="border-b p-5">
          <h2 className="font-semibold">Seller balances</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Commission shudhu delivered order er upor kete payout amount
            calculate kora hoy.
          </p>
        </div>

        {data.sellers.length === 0 ? (
          <div className="p-5">
            <EmptyState title="No sellers found" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-sm">
              <thead className="border-b bg-muted/50 text-left">
                <tr>
                  <th className="px-4 py-3 font-medium">Seller</th>
                  <th className="px-4 py-3 font-medium">Commission</th>
                  <th className="px-4 py-3 font-medium">Eligible orders</th>
                  <th className="px-4 py-3 font-medium">Payable now</th>
                  <th className="px-4 py-3 font-medium">Paid out</th>
                  <th className="px-4 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {data.sellers.map((seller) => (
                  <tr key={seller.id} className="border-b last:border-0">
                    <td className="px-4 py-3">
                      <p className="font-medium">{seller.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {seller.email}
                      </p>
                    </td>
                    <td className="px-4 py-3">{seller.commissionRate}%</td>
                    <td className="px-4 py-3">{seller.eligibleOrders}</td>
                    <td className="px-4 py-3 font-semibold">
                      {formatPrice(seller.eligibleAmount)}
                      {seller.eligibleAmount > 0 ? (
                        <p className="mt-0.5 text-[11px] font-normal text-muted-foreground">
                          Commission {formatPrice(seller.eligibleCommission)}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3">
                      {formatPrice(seller.paidAmount)}
                      <p className="text-[11px] text-muted-foreground">
                        {seller.payoutCount} payout
                        {seller.payoutCount === 1 ? '' : 's'}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        size="sm"
                        disabled={seller.eligibleAmount <= 0}
                        onClick={() => openPayoutForm(seller)}
                      >
                        Mark as paid
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card className="mt-6 p-5">
        <h2 className="font-semibold">Recent payouts</h2>

        {data.recentPayouts.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              title="No payouts recorded yet"
              description="Settle eligible seller earnings to see payout history here."
            />
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[680px] text-sm">
              <thead className="border-b text-left text-xs text-muted-foreground">
                <tr>
                  <th className="pb-2 font-medium">Date</th>
                  <th className="pb-2 font-medium">Seller</th>
                  <th className="pb-2 font-medium">Method</th>
                  <th className="pb-2 font-medium">Reference</th>
                  <th className="pb-2 font-medium">Orders</th>
                  <th className="pb-2 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody>
                {data.recentPayouts.map((payout) => (
                  <tr key={payout.id} className="border-b last:border-0">
                    <td className="py-3 text-xs">
                      {new Date(payout.paidAt).toLocaleString()}
                    </td>
                    <td className="py-3">
                      <p className="text-xs font-medium">
                        {payout.seller.name}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {payout.seller.email}
                      </p>
                    </td>
                    <td className="py-3 text-xs">
                      {formatMethod(payout.method)}
                    </td>
                    <td className="py-3 text-xs text-muted-foreground">
                      {payout.reference ?? '—'}
                      {payout.note ? (
                        <p className="mt-0.5">{payout.note}</p>
                      ) : null}
                    </td>
                    <td className="py-3 text-xs">{payout.orderCount}</td>
                    <td className="py-3 text-right font-semibold">
                      {formatPrice(payout.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
