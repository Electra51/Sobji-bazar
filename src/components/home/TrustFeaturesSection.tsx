import {
  BadgePercent,
  Headphones,
  PiggyBank,
  RotateCcw,
  Truck,
} from 'lucide-react'

const features = [
  {
    icon: Truck,
    title: 'Free Shipping',
    description: 'Orders ৳1000 or more',
  },
  {
    icon: PiggyBank,
    title: 'Save Money',
    description: 'At lowest price',
  },
  {
    icon: RotateCcw,
    title: '100% Return Policy',
    description: 'Any time return product',
  },
  {
    icon: BadgePercent,
    title: 'Best Deal Offer',
    description: 'Grab your deals and save',
  },
  {
    icon: Headphones,
    title: 'Support 24/7',
    description: 'Contact us 24 hours a day',
  },
]

export default function TrustFeaturesSection() {
  return (
    <section className="-mb-20 w-full bg-gradient-to-r from-[#191919] via-[#20261a] to-[#191919] text-white">
      <div className="mx-auto grid w-full max-w-360 gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-5 lg:gap-6 lg:px-8">
        {features.map((feature) => (
          <div key={feature.title} className="flex items-center gap-4">
            <feature.icon
              className="size-11 shrink-0 text-[#a3c35a]"
              strokeWidth={1.5}
              aria-hidden
            />
            <div className="min-w-0">
              <h3 className="text-base font-semibold text-white">
                {feature.title}
              </h3>
              <p className="mt-0.5 text-sm text-white/60">
                {feature.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
