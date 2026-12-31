import { CheckCircle2 } from "lucide-react";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from '@/i18n/navigation'

import { Button } from "@/components/ui/button";
import { fetchDailyGroceryDeals } from "@/lib/home-products";
import RecommendedRail from "./RecommendedRail";

const CAMPAIGN_DISCOUNT_PERCENT = 9;

export default async function DailyGroceryDealSection() {
  const t = await getTranslations()
  const { items, categorySlugs } = await fetchDailyGroceryDeals(12);

  if (items.length === 0) {
    return null;
  }

  const badgePercent = CAMPAIGN_DISCOUNT_PERCENT;
  const shopHref =
    categorySlugs.length > 0
      ? `/shop?categories=${encodeURIComponent(categorySlugs.join(","))}`
      : "/shop?categories=beverages";

  return (
    <section className="mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-2xl border bg-linear-to-r from-[#f4f5f7] via-white to-[#eef3e3]">
        <div className="grid items-center gap-6 px-5 sm:px-8 lg:grid-cols-[1.2fr_auto_1fr]">
          <div>
            <p className="inline-flex items-center gap-1.5 rounded-full text-xs font-semibold uppercase tracking-wide text-primary">
              {t('home.beverages')}
            </p>
            <h2 className="mt-3 text-2xl font-bold leading-tight sm:text-3xl">
              {t('home.tuesdayNightDeal')}
            </h2>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              {t('home.dailyGroceryDesc')}
            </p>
            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <li className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="size-3.5 text-primary" />
                {t('home.beveragesOnly')}
              </li>
              <li className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="size-3.5 text-primary" />
                {t('home.cashOnDelivery')}
              </li>
            </ul>
            <Button asChild className="mt-4 rounded-full">
              <Link href={shopHref}>{t('common.shopNow')}</Link>
            </Button>
          </div>

          <div className="flex justify-center">
            <div className="flex size-24 flex-col items-center justify-center rounded-md rotate-30 bg-red-600 text-center text-white shadow-lg sm:size-28">
              <span className="text-xl font-bold leading-none sm:text-2xl">
                {badgePercent}%
              </span>
              <span className="mt-1 text-[11px] font-semibold uppercase sm:text-xs">
                {t('home.discount')}
              </span>
              <span className="mt-1 text-[9px] text-white/80 sm:text-[10px]">
                {t('home.limitedTime')}
              </span>
            </div>
          </div>

          <Image
            src="/beverage1.png"
            alt={t('home.beveragesAlt')}
            width={810}
            height={520}
            sizes="(min-width: 1024px) 480px, 320px"
            className="mx-auto h-auto w-full max-w-[320px] object-contain lg:max-w-120"
          />
        </div>
      </div>

      <RecommendedRail
        products={items}
        label="Beverages and ice cream Tuesday night deal products"
      />
    </section>
  );
}
