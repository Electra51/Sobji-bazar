import {
  BadgePercent,
  Headphones,
  PiggyBank,
  RotateCcw,
  Truck,
} from 'lucide-react'
import { getTranslations } from 'next-intl/server'

const features = [
  { icon: Truck, titleKey: 'freeShipping', descKey: 'freeShippingDesc' },
  { icon: PiggyBank, titleKey: 'saveMoney', descKey: 'saveMoneyDesc' },
  { icon: RotateCcw, titleKey: 'returnPolicy', descKey: 'returnPolicyDesc' },
  { icon: BadgePercent, titleKey: 'bestDeal', descKey: 'bestDealDesc' },
  { icon: Headphones, titleKey: 'support', descKey: 'supportDesc' },
]

export default async function TrustFeaturesSection() {
  const t = await getTranslations('trust')
  return (
    <section className="-mb-20 w-full bg-gradient-to-r from-[#191919] via-[#20261a] to-[#191919] text-white">
      <div className="mx-auto grid w-full max-w-360 gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-5 lg:gap-6 lg:px-8">
        {features.map((feature) => (
          <div key={feature.titleKey} className="flex items-center gap-4">
            <feature.icon
              className="size-11 shrink-0 text-[#a3c35a]"
              strokeWidth={1.5}
              aria-hidden
            />
            <div className="min-w-0">
              <h3 className="text-base font-semibold text-white">
                {t(feature.titleKey)}
              </h3>
              <p className="mt-0.5 text-sm text-white/60">
                {t(feature.descKey)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
