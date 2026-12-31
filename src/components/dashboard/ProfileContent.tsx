'use client'

import { useTranslations } from 'next-intl'

import { Link } from '@/i18n/navigation'

import PageHeader from '@/components/dashboard/PageHeader'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useAuth } from '@/lib/auth'

export default function ProfileContent() {
  const { user, logout } = useAuth()
  const td = useTranslations('dashboardShared')

  if (!user) {
    return null
  }

  return (
    <div>
      <PageHeader
        title={td('profile.title')}
        description={td('profile.description')}
      />

      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <Card className="p-5">
          <h2 className="font-semibold">{td('profile.accountInformation')}</h2>

          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium uppercase text-muted-foreground">
                {td('profile.name')}
              </p>
              <p className="mt-1 font-medium">{user.name}</p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase text-muted-foreground">
                {td('profile.email')}
              </p>
              <p className="mt-1 flex flex-wrap items-center gap-2 font-medium">
                {user.email}
                <span
                  className={
                    user.emailVerified
                      ? 'rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary'
                      : 'rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground'
                  }
                >
                  {user.emailVerified ? td('profile.verified') : td('profile.notVerified')}
                </span>
              </p>
            </div>

            <div>
              <p className="text-xs font-medium uppercase text-muted-foreground">
                {td('profile.role')}
              </p>
              <p className="mt-1 font-medium capitalize">
                {td(`roles.${user.role.toLowerCase()}`)}
              </p>
            </div>

            {user.seller ? (
              <div>
                <p className="text-xs font-medium uppercase text-muted-foreground">
                  {td('profile.store')}
                </p>
                <p className="mt-1 font-medium">{user.seller.name}</p>
              </div>
            ) : null}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="font-semibold">{td('profile.quickActions')}</h2>

          <div className="mt-4 flex flex-col gap-2">
            <Button asChild className="w-full justify-start">
              <Link href="/">{td('profile.continueShopping')}</Link>
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start"
              onClick={() => void logout()}
            >
              {td('profile.logout')}
            </Button>
          </div>
        </Card>
      </div>
    </div>
  )
}
