import {
  BadgePercent,
  Headphones,
  LayoutDashboard,
  ShieldCheck,
  Store,
  Truck,
} from 'lucide-react'

const features = [
  {
    icon: Truck,
    title: 'Fast, reliable delivery',
    description:
      'Choose a delivery slot that suits you and get fresh groceries at your doorstep — with free delivery on orders of ৳1000 or more.',
  },
  {
    icon: ShieldCheck,
    title: 'Verified sellers & products',
    description:
      'Every seller goes through admin verification and every product is reviewed before it goes live, so you can shop with confidence.',
  },
  {
    icon: Store,
    title: 'Local sellers, one storefront',
    description:
      'Discover stores from your neighbourhood and buy fresh produce, dairy, meat, frozen foods and daily essentials in a single order.',
  },
  {
    icon: BadgePercent,
    title: 'Weekly discounts & best deals',
    description:
      'Look out for admin-approved weekly discounts on popular products — savings are applied automatically at checkout.',
  },
  {
    icon: LayoutDashboard,
    title: 'Powerful seller dashboard',
    description:
      'Sellers manage products, variants, stock, orders and offers from one dashboard built to help local businesses grow online.',
  },
  {
    icon: Headphones,
    title: 'Support whenever you need',
    description:
      'Questions about an order or your store? Our support team is here to help customers and sellers throughout the week.',
  },
]

export default function AboutSecond() {
  return (
    <section className="mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary">
          Why Sobji Bazar
        </span>
        <h2 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Everything you need for a better grocery run
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          We combine the freshness of local markets with the convenience of
          modern online shopping — for both customers and sellers.
        </p>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((feature) => (
          <div
            key={feature.title}
            className="rounded-xl border bg-card p-5 transition-shadow hover:shadow-md sm:p-6"
          >
            <div className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <feature.icon className="size-5" />
            </div>
            <h3 className="mt-4 font-semibold text-foreground">
              {feature.title}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
              {feature.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}
