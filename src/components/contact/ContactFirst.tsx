import { Link } from '@/i18n/navigation'
import { getTranslations } from 'next-intl/server'
import { Clock, Headphones, Mail, Phone } from 'lucide-react'

import { Button } from '@/components/ui/button'

export default async function ContactFirst() {
  const t = await getTranslations('contact')
  return (
    <section className="relative w-full overflow-hidden bg-gradient-to-br from-secondary via-background to-accent">
      <div className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-primary/10" />
      <div className="pointer-events-none absolute -bottom-28 -left-20 size-72 rounded-full bg-primary/5" />

      <div className="relative mx-auto w-full max-w-360 px-4 py-14 text-center sm:px-6 lg:px-8 lg:py-20">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary">
          <Headphones className="size-3.5" />
          {t('eyebrow')}
        </span>

        <h1 className="mx-auto mt-4 max-w-2xl text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
          {t('title')}
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          {t('desc')}
        </p>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg" className="rounded-full">
            <a href="tel:+9888256666">
              <Phone className="size-4" />
              {t('callHotline')}
            </a>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="rounded-full bg-background/70"
          >
            <a href="mailto:support@pachmisheli.com">
              <Mail className="size-4" />
              {t('emailUs')}
            </a>
          </Button>
        </div>

        <p className="mt-6 inline-flex items-center gap-1.5 text-xs text-muted-foreground sm:text-sm">
          <Clock className="size-3.5 text-primary" />
          {t('hours')}
        </p>

        <div className="mt-6">
          <Link
            href="/become-seller"
            className="text-sm font-medium text-primary hover:underline"
          >
            {t('sellCta')}
          </Link>
        </div>
      </div>
    </section>
  )
}
