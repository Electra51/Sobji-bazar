import { Store } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from '@/i18n/navigation'

import { Button } from "@/components/ui/button";

export default async function AboutCta() {
  const t = await getTranslations("about")
  return (
    <section className="mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-2xl bg-linear-to-r from-primary to-primary p-6 text-primary-foreground sm:p-10">
        <div className="absolute -top-16 -right-16 size-56 rounded-full bg-white/10" />
        <div className="absolute -bottom-20 left-1/3 size-56 rounded-full bg-white/5" />

        <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full py-1 text-xs font-semibold uppercase tracking-wide">
              <Store className="size-3.5" />
              {t('ctaBadge')}
            </span>
            <h2 className="mt-3 text-2xl font-bold leading-tight sm:text-3xl">
              {t('ctaTitle')}
            </h2>
            <p className="mt-2 max-w-xl text-sm text-white/85 sm:text-base">
              {t('ctaDesc')}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap gap-3">
            <Button
              asChild
              size="lg"
              variant="secondary"
              className="rounded-full"
            >
              <Link href="/shop">{t('startShopping')}</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="rounded-full border-white/40 bg-white/10 text-white hover:bg-white/20 hover:text-white"
            >
              <Link href="/become-seller">{t('becomeSeller')}</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
