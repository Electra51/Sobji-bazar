'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'

interface TimeLeft {
  days: number
  hours: number
  minutes: number
  seconds: number
}

const getTarget = () => {
  const now = new Date()
  const target = new Date(now)
  const daysUntilSunday = (7 - now.getDay()) % 7

  target.setDate(now.getDate() + daysUntilSunday)
  target.setHours(23, 59, 59, 999)

  if (target.getTime() <= now.getTime()) {
    target.setDate(target.getDate() + 7)
  }

  return target
}

const getTimeLeft = (target: Date): TimeLeft => {
  const diff = Math.max(0, target.getTime() - Date.now())

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  }
}

export default function DealCountdown() {
  const t = useTranslations('common')
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null)

  useEffect(() => {
    const target = getTarget()

    const update = () => setTimeLeft(getTimeLeft(target))
    update()

    const timer = window.setInterval(update, 1000)
    return () => window.clearInterval(timer)
  }, [])

  const items = [
    { label: 'Days', value: timeLeft?.days },
    { label: 'Hrs', value: timeLeft?.hours },
    { label: 'Mins', value: timeLeft?.minutes },
    { label: 'Secs', value: timeLeft?.seconds },
  ]

  return (
    <div
      className="flex items-center gap-2"
      role="timer"
      aria-label={t('dealTimerAria')}
    >
      {items.map((item) => (
        <div
          key={item.label}
          className="flex min-w-12 flex-col items-center rounded-md bg-red-600 px-2 py-1.5 text-white shadow-sm"
        >
          <span className="text-base font-bold leading-none tabular-nums">
            {item.value != null ? String(item.value).padStart(2, '0') : '--'}
          </span>
          <span className="mt-1 text-[10px] leading-none text-white/85">
            {item.label}
          </span>
        </div>
      ))}
    </div>
  )
}
