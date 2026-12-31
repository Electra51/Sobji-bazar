'use client'

import { Link } from '@/i18n/navigation'
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  UserRound,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useTranslations } from 'next-intl'

import { useAuth } from '@/lib/auth'

export default function AuthButtons() {
  const t = useTranslations()
  const { user, loading, logout } = useAuth()

  if (loading) {
    return (
      <div
        className="h-8 w-24 animate-pulse rounded-md bg-muted"
        aria-hidden
      />
    )
  }

  const hasPendingApplication =
    user?.role === 'CUSTOMER' &&
    user.sellerApplications?.[0]?.status === 'PENDING'

  const dashboardHref = !user
    ? '/account'
    : user.role === 'ADMIN'
      ? '/admin'
      : user.role === 'SELLER'
        ? '/seller'
        : hasPendingApplication
          ? '/become-seller'
          : '/account'

  const profileHref = !user
    ? '/account'
    : user.role === 'ADMIN'
      ? '/admin/profile'
      : user.role === 'SELLER'
        ? '/seller/profile'
        : '/account'

  return (
    <div className="flex items-center gap-1.5 sm:gap-2">
      {!user ? (
        <Button
          asChild
          variant="outline"
          size="sm"
          className="hidden sm:inline-flex"
        >
          <Link href="/become-seller">{t('common.becomeSeller')}</Link>
        </Button>
      ) : null}

      {user ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="sm" variant="outline" className="gap-1.5">
              {t('common.hi', { name: user.name.split(' ')[0] || 'there' })}
              <ChevronDown className="size-3.5 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="pb-1">
              <span className="block truncate text-sm font-semibold">
                {user.name}
              </span>
              <span className="block truncate text-xs font-normal text-muted-foreground">
                {user.email}
              </span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href={dashboardHref} className="w-full">
                <LayoutDashboard />
                {t('common.dashboard')}
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href={profileHref} className="w-full">
                <UserRound />
                {t('common.profile')}
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => void logout()}
              className="text-destructive focus:text-destructive"
            >
              <LogOut />
              {t('common.logOut')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <Button asChild size="sm">
          <Link href="/login">{t('common.signIn')}</Link>
        </Button>
      )}
    </div>
  )
}
