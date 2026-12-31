'use client'

import { Globe } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'

import { usePathname, useRouter } from '@/i18n/navigation'
import { routing } from '@/i18n/routing'
import { cn } from '@/lib/utils'

export default function LanguageSwitcher({
  className,
}: {
  className?: string
}) {
  const locale = useLocale()
  const t = useTranslations('language')
  const pathname = usePathname()
  const router = useRouter()

  const changeLocale = (nextLocale: string) => {
    if (nextLocale === locale) return
    const search = window.location.search
    router.replace(`${pathname}${search}`, { locale: nextLocale })
  }

  return (
    <div
      className={cn(
        'inline-flex items-center gap-0.5 rounded-full border bg-background p-0.5 text-xs font-semibold shadow-sm',
        className,
      )}
      role="group"
      aria-label={t('label')}
    >
      <Globe className="ml-1.5 size-3.5 text-muted-foreground" />
      {routing.locales.map((item) => (
        <button
          key={item}
          type="button"
          onClick={() => changeLocale(item)}
          aria-pressed={locale === item}
          className={cn(
            'rounded-full px-2 py-1 leading-none transition-colors',
            locale === item
              ? 'bg-primary text-primary-foreground'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {item === 'bn' ? 'বাংলা' : 'EN'}
        </button>
      ))}
    </div>
  )
}
