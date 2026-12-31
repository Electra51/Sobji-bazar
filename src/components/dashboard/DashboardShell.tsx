'use client'

import { Link } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import {
  BadgePercent,
  ClipboardCheck,
  Image as ImageIcon,
  Clock,
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Package,
  ShoppingBag,
  Star,
  Store,
  UserRound,
  UsersRound,
  Wallet,
} from 'lucide-react'

import LanguageSwitcher from '@/components/layout/LanguageSwitcher'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { useAuth } from '@/lib/auth'
import { cn } from '@/lib/utils'

interface NavItem {
  href: string
  labelKey: string
  icon: React.ComponentType<{ className?: string }>
}

const customerNav: NavItem[] = [
  { href: '/account', labelKey: 'dashboard.overview', icon: LayoutDashboard },
  { href: '/account/orders', labelKey: 'dashboard.myOrders', icon: ShoppingBag },
  { href: '/account/reviews', labelKey: 'dashboard.myReviews', icon: Star },
  { href: '/account/addresses', labelKey: 'dashboard.deliveryAddress', icon: MapPin },
]

const sellerNav: NavItem[] = [
  { href: '/seller', labelKey: 'dashboard.overview', icon: LayoutDashboard },
  { href: '/seller/products', labelKey: 'dashboard.products', icon: Package },
  { href: '/seller/orders', labelKey: 'dashboard.orders', icon: ShoppingBag },
  {
    href: '/seller/payouts',
    labelKey: 'dashboard.earningsPayouts',
    icon: Wallet,
  },
  { href: '/seller/reviews', labelKey: 'dashboard.reviews', icon: Star },
  { href: '/seller/offers', labelKey: 'dashboard.weeklyOffers', icon: BadgePercent },
  { href: '/seller/store', labelKey: 'dashboard.storeSettings', icon: Store },
  { href: '/seller/profile', labelKey: 'dashboard.profile', icon: UserRound },
]

const adminNav: NavItem[] = [
  { href: '/admin', labelKey: 'dashboard.overview', icon: LayoutDashboard },
  {
    href: '/admin/seller-applications',
    labelKey: 'dashboard.sellerApplications',
    icon: ClipboardCheck,
  },
  { href: '/admin/sellers', labelKey: 'dashboard.sellers', icon: Store },
  { href: '/admin/categories', labelKey: 'dashboard.categories', icon: FolderTree },
  { href: '/admin/banners', labelKey: 'dashboard.banners', icon: ImageIcon },
  { href: '/admin/products', labelKey: 'dashboard.products', icon: Package },
  {
    href: '/admin/weekly-discounts',
    labelKey: 'dashboard.weeklyDiscounts',
    icon: BadgePercent,
  },
  { href: '/admin/orders', labelKey: 'dashboard.orders', icon: ShoppingBag },
  { href: '/admin/payouts', labelKey: 'dashboard.sellerPayouts', icon: Wallet },
  {
    href: '/admin/delivery-slots',
    labelKey: 'dashboard.deliverySlots',
    icon: Clock,
  },
  { href: '/admin/reviews', labelKey: 'dashboard.reviews', icon: Star },
  { href: '/admin/users', labelKey: 'dashboard.users', icon: UsersRound },
  { href: '/admin/profile', labelKey: 'dashboard.profile', icon: UserRound },
]

export default function DashboardShell({
  children,
}: {
  children: React.ReactNode
}) {
  const { user, loading, logout } = useAuth()
  const t = useTranslations()
  const pathname = usePathname()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)

  const isAdminArea = pathname.startsWith('/admin')
  const isCustomerArea = pathname.startsWith('/account')
  const navItems = isAdminArea
    ? adminNav
    : isCustomerArea
      ? customerNav
      : sellerNav
  const overviewHref = isAdminArea
    ? '/admin'
    : isCustomerArea
      ? '/account'
      : '/seller'
  const areaLabel = isAdminArea
    ? t('dashboard.admin')
    : isCustomerArea
      ? t('dashboard.customer')
      : t('dashboard.seller')
  const areaSubtitle = isAdminArea
    ? t('dashboard.adminSubtitle')
    : isCustomerArea
      ? t('dashboard.customerSubtitle')
      : t('dashboard.sellerSubtitle')
  const isActive = (href: string) =>
    href === overviewHref ? pathname === href : pathname.startsWith(href)

  const activeItem =
    navItems.find((item) => isActive(item.href)) ?? navItems[0]

  useEffect(() => {
    if (loading) return

    if (!user) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`)
      return
    }

    const home =
      user.role === 'ADMIN'
        ? '/admin'
        : user.role === 'SELLER'
          ? '/seller'
          : '/account'

    if (isAdminArea && user.role !== 'ADMIN') {
      router.replace(home)
      return
    }

    if (isCustomerArea && user.role !== 'CUSTOMER') {
      router.replace(home)
      return
    }

    if (!isAdminArea && !isCustomerArea && user.role !== 'SELLER') {
      router.replace(home)
    }
  }, [loading, user, pathname, isAdminArea, isCustomerArea, router])

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  const allowedRole =
    isAdminArea
      ? user?.role === 'ADMIN'
      : isCustomerArea
        ? user?.role === 'CUSTOMER'
        : user?.role === 'SELLER'

  if (loading || !user || !allowedRole) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="size-8 animate-spin rounded-full border-2 border-muted border-t-primary" />
      </div>
    )
  }

  const sidebar = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col bg-background">
      <div className="flex h-16 items-center gap-2 border-b px-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logo.svg"
          alt="Pachmisheli logo"
          className="h-8 w-8 shrink-0 object-contain"
        />
        <span className="text-sm font-extrabold tracking-tight text-[#1d3308]">
          Pachmisheli
        </span>
        <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary">
          {areaLabel}
        </span>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
              isActive(item.href)
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground',
            )}
          >
            <item.icon className="size-4" />
            {t(item.labelKey)}
          </Link>
        ))}
      </nav>

      <div className="space-y-1 border-t p-3">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <ExternalLink className="size-4" />
          {t('common.backToStore')}
        </Link>
        <button
          type="button"
          onClick={() => void logout()}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <LogOut className="size-4" />
          {t('common.logOut')}
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <aside className="hidden w-64 shrink-0 border-r lg:block">
        {sidebar()}
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex h-16 shrink-0 items-center gap-3 border-b bg-background px-4 lg:px-6">
          <div className="lg:hidden">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Open menu">
                  <Menu />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72 p-0">
                <SheetTitle className="sr-only">
                  {t('dashboard.navLabel')}
                </SheetTitle>
                {sidebar(() => setMobileOpen(false))}
              </SheetContent>
            </Sheet>
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">
              {t(activeItem.labelKey)}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {areaSubtitle}
            </p>
          </div>

          <div className="ml-auto flex items-center gap-3">
            <LanguageSwitcher className="hidden sm:inline-flex" />
            <div className="hidden text-right sm:block">
              <p className="max-w-40 truncate text-sm font-medium">
                {user.name}
              </p>
              <p className="text-xs capitalize text-muted-foreground">
                {user.role.toLowerCase()}
              </p>
            </div>
            {!isCustomerArea ? (
              <Link
                href={isAdminArea ? '/admin/profile' : '/seller/profile'}
                className="hidden rounded-md border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary sm:block"
              >
                {t('common.myAccount')}
              </Link>
            ) : null}
          </div>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto bg-muted/30 p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
