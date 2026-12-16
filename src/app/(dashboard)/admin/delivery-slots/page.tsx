'use client'

import { useCallback, useEffect, useState } from 'react'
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
          : 'Could not load delivery slots.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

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
      toast.success('Delivery slot created')
      setLabel('')
      await load()
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : 'Could not create the slot.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const deactivate = async (slot: DeliverySlot) => {
    if (!window.confirm(`Deactivate "${slot.label}"?`)) return

    setPendingId(slot.id)

    try {
      await api.delete(`/api/v1/delivery-slot/${slot.id}`)
      toast.success('Delivery slot deactivated')
      await load()
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : 'Could not deactivate the slot.',
      )
    } finally {
      setPendingId(null)
    }
  }

  return (
    <div>
      <PageHeader
        title="Delivery slots"
        description="Configure the time windows customers can choose at checkout."
      />

      <div className="grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
        <Card className="p-5">
          <h2 className="font-semibold">Add delivery slot</h2>
          <form className="mt-4 space-y-3" onSubmit={createSlot}>
            <div className="space-y-2">
              <Label htmlFor="slot-label">Label</Label>
              <Input
                id="slot-label"
                required
                value={label}
                onChange={(event) => setLabel(event.target.value)}
                placeholder="Morning 9-12"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="slot-start">Start time</Label>
                <Input
                  id="slot-start"
                  type="time"
                  required
                  value={startTime}
                  onChange={(event) => setStartTime(event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="slot-end">End time</Label>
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
                <Label htmlFor="slot-capacity">Capacity / day</Label>
                <Input
                  id="slot-capacity"
                  type="number"
                  min="1"
                  value={capacity}
                  onChange={(event) => setCapacity(event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="slot-sort">Sort order</Label>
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
              {submitting ? 'Creating…' : 'Create slot'}
            </Button>
          </form>
        </Card>

        <div>
          {loading ? (
            <div className="h-72 animate-pulse rounded-xl bg-muted" />
          ) : slots.length === 0 ? (
            <EmptyState title="No delivery slots yet" />
          ) : (
            <Card className="overflow-hidden p-0">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[620px] text-sm">
                  <thead className="border-b bg-muted/50 text-left">
                    <tr>
                      <th className="px-4 py-3 font-medium">Slot</th>
                      <th className="px-4 py-3 font-medium">Time</th>
                      <th className="px-4 py-3 font-medium">Capacity</th>
                      <th className="px-4 py-3 font-medium">Active</th>
                      <th className="px-4 py-3 text-right font-medium">
                        Actions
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
                          {slot.isActive ? 'Yes' : 'No'}
                        </td>
                        <td className="px-4 py-3 text-right">
                          {slot.isActive ? (
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={pendingId === slot.id}
                              onClick={() => void deactivate(slot)}
                            >
                              Deactivate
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
