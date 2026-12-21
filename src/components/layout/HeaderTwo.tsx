'use client'

import { BadgePercent, EllipsisVertical, PhoneCall } from 'lucide-react'
import Link from 'next/link'

import { Button } from '@/components/ui/button'
import { useAuth } from '@/lib/auth'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/shop', label: 'Shop' },
  { href: '/about', label: 'About' },
]

export default function HeaderTwo() {
  const { user } = useAuth()

  return (
    <div className="sticky top-0 z-40 bg-primary text-primary-foreground shadow-sm">
      <div className="mx-auto flex w-full max-w-360 items-center gap-2 px-4 py-2 sm:gap-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-0.5 sm:gap-1">
          {navLinks.map((link) => (
            <Button
              key={link.href}
              asChild
              variant="ghost"
              className="px-2 text-primary-foreground hover:bg-white/15 hover:text-primary-foreground sm:px-3"
            >
              <Link href={link.href}>{link.label}</Link>
            </Button>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-2">
          <Link
            href="/weekly-discount"
            className="hidden items-center gap-1.5 text-sm font-medium transition-opacity hover:opacity-80 hover:underline lg:flex"
          >
            <BadgePercent className="size-5" />
            <span>Weekly Discount!</span>
          </Link>

          <div className="hidden items-center gap-2 rounded-md bg-red-600 px-3 py-1.5 text-white lg:flex">
            <PhoneCall className="size-4" />
            <div className="leading-tight">
              <p className="text-[10px] leading-none text-white/80">
                Hotline Number
              </p>
              <p className="mt-0.5 text-xs font-semibold leading-none">
                +9888-256-666
              </p>
            </div>
          </div>

          <div className="lg:hidden">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Open menu"
                  className="text-primary-foreground hover:bg-white/15 hover:text-primary-foreground"
                >
                  <EllipsisVertical />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                {!user ? (
                  <>
                    <DropdownMenuItem asChild>
                      <Link href="/become-seller" className="w-full">
                        Become a Seller
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                  </>
                ) : null}
                <DropdownMenuItem asChild>
                  <Link
                    href="/weekly-discount"
                    className="flex w-full items-center gap-2"
                  >
                    <BadgePercent className="size-4" />
                    Weekly Discount!
                  </Link>
                </DropdownMenuItem>
                <div className="mx-2 my-1 flex items-center gap-2 rounded-md bg-red-600 px-2.5 py-1.5 text-white">
                  <PhoneCall className="size-4" />
                  <div className="leading-tight">
                    <p className="text-[10px] leading-none text-white/80">
                      Hotline Number
                    </p>
                    <p className="mt-0.5 text-xs font-semibold leading-none">
                      +9888-256-666
                    </p>
                  </div>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </div>
  )
}
