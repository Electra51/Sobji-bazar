'use client'

import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'

import { Card } from '@/components/ui/card'
import LanguageSwitcher from '@/components/layout/LanguageSwitcher'

interface AuthLayoutProps {
  title: string
  subtitle?: string
  children: React.ReactNode
  footer?: React.ReactNode
}

export default function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}: AuthLayoutProps) {
  const t = useTranslations('auth')
  const common = useTranslations('common')
  return (
    <section className="relative mx-auto grid w-full max-w-5xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:px-8">
      <LanguageSwitcher className="absolute right-4 top-3 z-10 sm:right-6 lg:right-8" />
      <div className="relative hidden min-h-[440px] overflow-hidden rounded-2xl lg:block">
        <Image
          src="/images/shop1.jpg"
          alt={t('tagline')}
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
        <div className="absolute bottom-8 left-8 max-w-xs text-white">
          <p className="text-2xl font-semibold">{t('tagline')}</p>
          <p className="mt-2 text-sm text-white/80">
            {t('taglineSubtitle')}
          </p>
        </div>
      </div>

      <Card className="justify-center p-6 sm:p-8">
        <div className="space-y-1">
          <Link href="/" className="inline-flex items-center gap-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.svg"
              alt={`${common('brand')} logo`}
              className="h-8 w-8 shrink-0 object-contain"
            />
            <span className="flex flex-col leading-tight">
              <span className="text-base font-extrabold tracking-tight text-[#1d3308]">
                {common('brand')}
              </span>
              <span className="text-[10px] font-medium text-muted-foreground">
                {common('tagline')}
              </span>
            </span>
          </Link>
          <h1 className="text-2xl font-semibold">{title}</h1>
          {subtitle ? (
            <p className="text-sm text-muted-foreground">{subtitle}</p>
          ) : null}
        </div>

        <div className="mt-6">{children}</div>

        {footer ? (
          <div className="mt-6 text-sm text-muted-foreground">{footer}</div>
        ) : null}
      </Card>
    </section>
  )
}
