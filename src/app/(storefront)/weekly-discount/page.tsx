import type { Metadata } from 'next'

import WeeklyDiscountsPage from '@/components/weekly-discount/WeeklyDiscountsPage'
import { api, safeApi } from '@/lib/api'
import type {
  Paginated,
  WeeklyDiscountCurrent,
  WeeklyDiscountOffer,
} from '@/types/api'

export const metadata: Metadata = {
  title: 'Weekly Discount',
  description:
    'Grab limited-time weekly discounts on fresh groceries, daily essentials and more at Pachmisheli.',
}

export default async function WeeklyDiscountPage() {
  const [offers, current] = await Promise.all([
    safeApi(() =>
      api.get<Paginated<WeeklyDiscountOffer>>(
        '/api/v1/weekly-discount?limit=100&sort=discount',
      ),
    ),
    safeApi(() =>
      api.get<WeeklyDiscountCurrent>('/api/v1/weekly-discount/current'),
    ),
  ])

  return (
    <WeeklyDiscountsPage
      initialOffers={offers?.items ?? []}
      current={current ?? null}
    />
  )
}
