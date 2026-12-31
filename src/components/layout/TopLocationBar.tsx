'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { Check, ChevronDown, Headphones, MapPin, Truck } from 'lucide-react'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

const locations = [
  'dhaka',
  'chattogram',
  'sylhet',
  'khulna',
  'rajshahi',
  'barishal',
  'rangpur',
  'mymensingh',
] as const

const storageKey = 'sobjibazar.location'

export default function TopLocationBar() {
  const t = useTranslations('topbar')
  const [location, setLocation] = useState<(typeof locations)[number]>(locations[0])

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey)
      if (saved && locations.includes(saved as (typeof locations)[number])) {
        setLocation(saved as (typeof locations)[number])
      }
    } catch {
      // Ignore storage access errors (e.g. private browsing).
    }
  }, [])

  const selectLocation = (value: (typeof locations)[number]) => {
    setLocation(value)

    try {
      window.localStorage.setItem(storageKey, value)
    } catch {
      // Ignore storage access errors.
    }
  }

  return (
    <div className="border-b bg-muted/50 text-sm">
      <div className="mx-auto flex w-full max-w-360 items-center gap-2 px-4 py-1.5 sm:px-6 lg:px-8">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex items-center gap-1.5 rounded-md px-1 py-0.5 text-left outline-none transition-colors hover:text-primary focus-visible:text-primary"
              aria-label={t('chooseDeliveryLocation')}
            >
              <MapPin className="size-4 text-primary" />
              <span className="text-muted-foreground">{t('deliverTo')}</span>
              <span className="font-medium">{t(`locations.${location}`)}</span>
              <ChevronDown className="size-3.5 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuLabel>{t('chooseLocation')}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {locations.map((item) => (
              <DropdownMenuItem
                key={item}
                onClick={() => selectLocation(item)}
                className="flex items-center justify-between gap-2"
              >
                <span>{t(`locations.${item}`)}</span>
                {item === location ? (
                  <Check className="size-4 text-primary" />
                ) : null}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="ml-auto hidden items-center gap-4 text-xs text-muted-foreground sm:flex">
          <span className="inline-flex items-center gap-1.5">
            <Truck className="size-3.5 text-primary" />
            {t('freeDelivery')}
          </span>
          <span className="h-3.5 w-px bg-border" />
          <Link
            href="/contact"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-primary"
          >
            <Headphones className="size-3.5 text-primary" />
            {t('helpSupport')}
          </Link>
        </div>
      </div>
    </div>
  )
}
