'use client'

import { useTranslations } from 'next-intl'
import {
  type FormEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useState,
} from 'react'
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
  { value: 'BKASH', labelKey: 'bkash' },
  { value: 'NAGAD', labelKey: 'nagad' },
  { value: 'BANK', labelKey: 'bankTransfer' },
  { value: 'CASH', labelKey: 'cash' },
  { value: 'MANUAL', labelKey: 'other' },
]

export default function AdminPayoutsPage() {
  const t = useTranslations('adminOps')
  const formatMethod = (value: string) => {
    const method = methods.find((item) => item.value === value)
    return method ? t(`payouts.methods.${method.labelKey}`) : value
  }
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
          : t('payouts.loadError'),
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
        t('payouts.payoutRecorded', {
          amount: formatPrice(payingSeller.eligibleAmount),
          name: payingSeller.name,
        }),
      )
      setPayingSeller(null)
      await loadOverview()
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : t('payouts.recordError'),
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
        {t('payouts.unavailable')}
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
        title={t('payouts.title')}
        description={t('payouts.description')}
        actions={
          <Button variant="outline" onClick={() => void loadOverview()}>
            {t('common.refresh')}
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label={t('payouts.stats.payableNow')}
          value={formatPrice(data.totals.eligibleAmount)}
          hint={t('payouts.stats.waitingHint', { count: totalEligibleOrders })}
          icon={Wallet}
        />
        <StatCard
          label={t('payouts.stats.paidOut')}
          value={formatPrice(data.totals.paidAmount)}
          hint={
            data.recentPayouts.length > 0
              ? t('payouts.stats.recordedPayouts')
              : t('payouts.stats.noPayoutsYet')
          }
          icon={CheckCircle2}
        />
        <StatCard
          label={t('payouts.stats.sellersPayable')}
          value={sellersWithEligible.length}
          hint={t('payouts.stats.totalActiveStores', {
            count: data.sellers.length,
          })}
          icon={Wallet}
        />
      </div>

      {payingSeller ? (
        <Card className="mt-6 border-primary/30 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-semibold">
                {t('payouts.paySeller', { name: payingSeller.name })}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {t.rich('payouts.releasing', {
                  amount: formatPrice(payingSeller.eligibleAmount),
                  count: payingSeller.eligibleOrders,
                  strong: (chunks: ReactNode) => (
                    <span className="font-semibold text-foreground">
                      {chunks}
                    </span>
                  ),
                })}
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setPayingSeller(null)}
            >
              {t('common.close')}
            </Button>
          </div>

          <form
            className="mt-4 grid gap-4 sm:grid-cols-2"
            onSubmit={submitPayout}
          >
            <div className="space-y-2">
              <Label htmlFor="payout-method">{t('payouts.form.method')}</Label>
              <select
                id="payout-method"
                value={method}
                onChange={(event) => setMethod(event.target.value)}
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                {methods.map((item) => (
                  <option key={item.value} value={item.value}>
                    {t(`payouts.methods.${item.labelKey}`)}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="payout-reference">
                {t('payouts.form.referenceLabel')}
              </Label>
              <Input
                id="payout-reference"
                value={reference}
                onChange={(event) => setReference(event.target.value)}
                placeholder={t('payouts.form.referencePlaceholder')}
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="payout-note">{t('payouts.form.noteLabel')}</Label>
              <Input
                id="payout-note"
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder={t('payouts.form.notePlaceholder')}
              />
            </div>

            <div className="flex flex-wrap gap-2 sm:col-span-2">
              <Button type="submit" disabled={submitting}>
                {submitting
                  ? t('payouts.form.recording')
                  : t('payouts.form.confirm', {
                      amount: formatPrice(payingSeller.eligibleAmount),
                    })}
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setPayingSeller(null)}
              >
                {t('common.cancel')}
              </Button>
            </div>
          </form>
        </Card>
      ) : null}

      <Card className="mt-6 overflow-hidden p-0">
        <div className="border-b p-5">
          <h2 className="font-semibold">{t('payouts.balancesTitle')}</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {t('payouts.balancesDescription')}
          </p>
        </div>

        {data.sellers.length === 0 ? (
          <div className="p-5">
            <EmptyState title={t('payouts.noSellers')} />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-sm">
              <thead className="border-b bg-muted/50 text-left">
                <tr>
                  <th className="px-4 py-3 font-medium">
                    {t('payouts.columns.seller')}
                  </th>
                  <th className="px-4 py-3 font-medium">
                    {t('payouts.columns.commission')}
                  </th>
                  <th className="px-4 py-3 font-medium">
                    {t('payouts.columns.eligibleOrders')}
                  </th>
                  <th className="px-4 py-3 font-medium">
                    {t('payouts.columns.payableNow')}
                  </th>
                  <th className="px-4 py-3 font-medium">
                    {t('payouts.columns.paidOut')}
                  </th>
                  <th className="px-4 py-3 text-right font-medium">
                    {t('payouts.columns.action')}
                  </th>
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
                          {t('payouts.commissionAmount', {
                            amount: formatPrice(seller.eligibleCommission),
                          })}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3">
                      {formatPrice(seller.paidAmount)}
                      <p className="text-[11px] text-muted-foreground">
                        {t('payouts.payoutCount', {
                          count: seller.payoutCount,
                        })}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        size="sm"
                        disabled={seller.eligibleAmount <= 0}
                        onClick={() => openPayoutForm(seller)}
                      >
                        {t('payouts.markAsPaid')}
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
        <h2 className="font-semibold">{t('payouts.recentTitle')}</h2>

        {data.recentPayouts.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              title={t('payouts.noPayoutsTitle')}
              description={t('payouts.noPayoutsDescription')}
            />
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[680px] text-sm">
              <thead className="border-b text-left text-xs text-muted-foreground">
                <tr>
                  <th className="pb-2 font-medium">
                    {t('payouts.recentColumns.date')}
                  </th>
                  <th className="pb-2 font-medium">
                    {t('payouts.recentColumns.seller')}
                  </th>
                  <th className="pb-2 font-medium">
                    {t('payouts.recentColumns.method')}
                  </th>
                  <th className="pb-2 font-medium">
                    {t('payouts.recentColumns.reference')}
                  </th>
                  <th className="pb-2 font-medium">
                    {t('payouts.recentColumns.orders')}
                  </th>
                  <th className="pb-2 text-right font-medium">
                    {t('payouts.recentColumns.amount')}
                  </th>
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
