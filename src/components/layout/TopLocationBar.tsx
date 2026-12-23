'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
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
  'Dhaka, Bangladesh',
  'Chattogram, Bangladesh',
  'Sylhet, Bangladesh',
  'Khulna, Bangladesh',
  'Rajshahi, Bangladesh',
  'Barishal, Bangladesh',
  'Rangpur, Bangladesh',
  'Mymensingh, Bangladesh',
]

const storageKey = 'sobjibazar.location'

export default function TopLocationBar() {
  const [location, setLocation] = useState(locations[0])

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey)
      if (saved && locations.includes(saved)) {
        setLocation(saved)
      }
    } catch {
      // Ignore storage access errors (e.g. private browsing).
    }
  }, [])

  const selectLocation = (value: string) => {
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
              aria-label="Choose delivery location"
            >
              <MapPin className="size-4 text-primary" />
              <span className="text-muted-foreground">Deliver to:</span>
              <span className="font-medium">{location}</span>
              <ChevronDown className="size-3.5 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            <DropdownMenuLabel>Choose your location</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {locations.map((item) => (
              <DropdownMenuItem
                key={item}
                onClick={() => selectLocation(item)}
                className="flex items-center justify-between gap-2"
              >
                <span>{item}</span>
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
            Free delivery on ৳1000+
          </span>
          <span className="h-3.5 w-px bg-border" />
          <Link
            href="/contact"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-primary"
          >
            <Headphones className="size-3.5 text-primary" />
            Help &amp; Support
          </Link>
        </div>
      </div>
    </div>
  )
}
