import Image from 'next/image'
import Link from 'next/link'
import {
  ArrowRight,
  BadgePercent,
  Clock,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react'

import { Button } from '@/components/ui/button'

const stats = [
  { icon: BadgePercent, value: '12+', label: 'Product categories' },
  { icon: ShieldCheck, value: '100%', label: 'Admin-verified sellers' },
  { icon: Truck, value: '1–2 hr', label: 'Express delivery' },
  { icon: Clock, value: '24/7', label: 'Customer support' },
]

export default function AboutHeader() {
  return (
    <section className="w-full bg-gradient-to-br from-secondary via-background to-accent">
      <div className="mx-auto w-full max-w-360 px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary">
              <Sparkles className="size-3.5" />
              About Sobji Bazar
            </span>

            <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              Fresh groceries from{' '}
              <span className="text-primary">local sellers</span>, delivered
              to your door
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Sobji Bazar is a multi-vendor grocery marketplace connecting
              trusted local sellers with families across Bangladesh. From fresh
              vegetables and seasonal fruits to everyday essentials, everything
              you need is in one simple storefront.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg" className="rounded-full">
                <Link href="/shop">
                  Shop now
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="rounded-full bg-background/70"
              >
                <Link href="/become-seller">Become a seller</Link>
              </Button>
            </div>

            <dl className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border bg-background/70 p-3.5 backdrop-blur-sm"
                >
                  <stat.icon className="size-4 text-primary" />
                  <dt className="mt-2 text-xl font-bold leading-none text-foreground">
                    {stat.value}
                  </dt>
                  <dd className="mt-1 text-xs leading-snug text-muted-foreground">
                    {stat.label}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative pb-10 pl-6 sm:pl-10">
            <div className="relative h-72 overflow-hidden rounded-2xl shadow-lg sm:h-96">
              <Image
                src="/images/shop.jpg"
                alt="Fresh produce at a local market"
                fill
                priority
                sizes="(min-width: 1024px) 45vw, 100vw"
                className="object-cover"
              />
            </div>

            <div className="absolute bottom-0 left-0 h-32 w-32 overflow-hidden rounded-xl border-4 border-background shadow-xl sm:h-44 sm:w-44">
              <Image
                src="/images/6029674.jpg"
                alt="Fresh vegetables and fruits"
                fill
                sizes="180px"
                className="object-cover"
              />
            </div>

            <div className="absolute top-5 -right-1 flex items-center gap-2.5 rounded-xl border bg-background/95 px-3.5 py-2.5 shadow-lg backdrop-blur sm:right-3">
              <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Truck className="size-4" />
              </span>
              <div>
                <p className="text-xs font-semibold text-foreground">
                  Fast delivery
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Fresh within 1–2 hours
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
