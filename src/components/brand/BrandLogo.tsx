import { useTranslations } from 'next-intl'

import { Link } from '@/i18n/navigation'

import { cn } from '@/lib/utils'

interface BrandLogoProps {
  href?: string
  size?: 'sm' | 'md' | 'lg'
  showTagline?: boolean
  className?: string
}

const sizes = {
  sm: {
    icon: 'h-8 w-8',
    name: 'text-base',
    tagline: 'text-[10px]',
  },
  md: {
    icon: 'h-10 w-10 sm:h-11 sm:w-11',
    name: 'text-lg sm:text-xl',
    tagline: 'text-[10px]',
  },
  lg: {
    icon: 'h-12 w-12 sm:h-14 sm:w-14',
    name: 'text-2xl sm:text-3xl',
    tagline: 'text-xs',
  },
}

export default function BrandLogo({
  href = '/',
  size = 'md',
  showTagline = true,
  className,
}: BrandLogoProps) {
  const t = useTranslations()
  const styles = sizes[size]

  return (
    <Link
      href={href}
      aria-label={`${t('common.brand')} — ${t('common.tagline')}`}
      className={cn('inline-flex shrink-0 items-center gap-2.5', className)}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/logo.svg"
        alt={t('common.brand')}
        className={cn(styles.icon, 'shrink-0 object-contain')}
      />
      <span className="flex flex-col leading-tight">
        <span
          className={cn(
            'font-extrabold tracking-tight text-[#1d3308]',
            styles.name,
          )}
        >
          {t('common.brand')}
        </span>
        {showTagline ? (
          <span
            className={cn(
              'font-medium text-muted-foreground',
              styles.tagline,
            )}
          >
            {t('common.tagline')}
          </span>
        ) : null}
      </span>
    </Link>
  )
}
