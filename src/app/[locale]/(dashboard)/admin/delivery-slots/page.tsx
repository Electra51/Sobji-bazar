'use client'

import { useCallback, useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import toast from 'react-hot-toast'

import EmptyState from '@/components/dashboard/EmptyState'
import PageHeader from '@/components/dashboard/PageHeader'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ApiError, api } from '@/lib/api'
import type { DeliverySlot } from '@/types/api'

export default function AdminDeliverySlotsPage() {
  const t = useTranslations('adminContent')
  const [slots, setSlots] = useState<DeliverySlot[]>([])
  const [loading, setLoading] = useState(true)
  const [label, setLabel] = useState('')
  const [startTime, setStartTime] = useState('09:00')
  const [endTime, setEndTime] = useState('12:00')
  const [capacity, setCapacity] = useState('50')
  const [sortOrder, setSortOrder] = useState('0')
  const [submitting, setSubmitting] = useState(false)
  const [pendingId, setPendingId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)

    try {
      setSlots(
        await api.get<DeliverySlot[]>('/api/v1/delivery-slot/admin'),
      )
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : t('deliverySlots.couldNotLoad'),
      )
    } finally {
      setLoading(false)
    }
  }, [t])

  useEffect(() => {
    void load()
  }, [load])

  const createSlot = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitting(true)

    try {
      await api.post('/api/v1/delivery-slot', {
        label: label.trim(),
        startTime,
        endTime,
        capacity: Number(capacity) || 1,
        sortOrder: Number(sortOrder) || 0,
      })
      toast.success(t('deliverySlots.created'))
      setLabel('')
      await load()
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : t('deliverySlots.couldNotCreate'),
      )
    } finally {
      setSubmitting(false)
    }
  }

  const deactivate = async (slot: DeliverySlot) => {
    if (!window.confirm(t('deliverySlots.deactivateConfirm', { label: slot.label })))
      return

    setPendingId(slot.id)

    try {
      await api.delete(`/api/v1/delivery-slot/${slot.id}`)
      toast.success(t('deliverySlots.deactivated'))
      await load()
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : t('deliverySlots.couldNotDeactivate'),
      )
    } finally {
      setPendingId(null)
    }
  }

  return (
    <div>
      <PageHeader
        title={t('deliverySlots.pageTitle')}
        description={t('deliverySlots.pageDescription')}
      />

      <div className="grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
        <Card className="p-5">
          <h2 className="font-semibold">{t('deliverySlots.addTitle')}</h2>
          <form className="mt-4 space-y-3" onSubmit={createSlot}>
            <div className="space-y-2">
              <Label htmlFor="slot-label">{t('deliverySlots.label')}</Label>
              <Input
                id="slot-label"
                required
                value={label}
                onChange={(event) => setLabel(event.target.value)}
                placeholder={t('deliverySlots.labelPlaceholder')}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="slot-start">{t('deliverySlots.startTime')}</Label>
                <Input
                  id="slot-start"
                  type="time"
                  required
                  value={startTime}
                  onChange={(event) => setStartTime(event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="slot-end">{t('deliverySlots.endTime')}</Label>
                <Input
                  id="slot-end"
                  type="time"
                  required
                  value={endTime}
                  onChange={(event) => setEndTime(event.target.value)}
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="slot-capacity">{t('deliverySlots.capacity')}</Label>
                <Input
                  id="slot-capacity"
                  type="number"
                  min="1"
                  value={capacity}
                  onChange={(event) => setCapacity(event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="slot-sort">{t('deliverySlots.sortOrder')}</Label>
                <Input
                  id="slot-sort"
                  type="number"
                  min="0"
                  value={sortOrder}
                  onChange={(event) => setSortOrder(event.target.value)}
                />
              </div>
            </div>

            <Button type="submit" disabled={submitting}>
              {submitting
                ? t('deliverySlots.creating')
                : t('deliverySlots.createSlot')}
            </Button>
          </form>
        </Card>

        <div>
          {loading ? (
            <div className="h-72 animate-pulse rounded-xl bg-muted" />
          ) : slots.length === 0 ? (
            <EmptyState title={t('deliverySlots.noSlots')} />
          ) : (
            <Card className="overflow-hidden p-0">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[620px] text-sm">
                  <thead className="border-b bg-muted/50 text-left">
                    <tr>
                      <th className="px-4 py-3 font-medium">
                        {t('deliverySlots.thSlot')}
                      </th>
                      <th className="px-4 py-3 font-medium">
                        {t('deliverySlots.thTime')}
                      </th>
                      <th className="px-4 py-3 font-medium">
                        {t('deliverySlots.thCapacity')}
                      </th>
                      <th className="px-4 py-3 font-medium">
                        {t('deliverySlots.thActive')}
                      </th>
                      <th className="px-4 py-3 text-right font-medium">
                        {t('deliverySlots.thActions')}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {slots.map((slot) => (
                      <tr
                        key={slot.id}
                        className="border-b last:border-0"
                      >
                        <td className="px-4 py-3 font-medium">
                          {slot.label}
                        </td>
                        <td className="px-4 py-3">
                          {slot.startTime} – {slot.endTime}
                        </td>
                        <td className="px-4 py-3">{slot.capacity}</td>
                        <td className="px-4 py-3">
                          {slot.isActive
                            ? t('deliverySlots.yes')
                            : t('deliverySlots.no')}
                        </td>
                        <td className="px-4 py-3 text-right">
                          {slot.isActive ? (
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={pendingId === slot.id}
                              onClick={() => void deactivate(slot)}
                            >
                              {t('deliverySlots.deactivate')}
                            </Button>
                          ) : null}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
