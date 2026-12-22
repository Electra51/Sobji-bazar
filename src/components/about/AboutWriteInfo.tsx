import { CheckCircle2, Share2, Sparkles, ThumbsUp } from 'lucide-react'
import { FaFacebookF } from 'react-icons/fa'

import { Button } from '@/components/ui/button'

const highlights = [
  'Fresh vegetables, fruits, meat, dairy and daily essentials from local stores',
  'Admin-verified sellers and products for a trustworthy marketplace',
  'Transparent pricing with weekly discounts and automatic checkout savings',
  'Order management and seller tools built for growing local businesses',
]

export default function AboutWriteInfo() {
  return (
    <div>
      <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary">
        Our story
      </span>
      <h2 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
        Making fresh groceries simple for every home
      </h2>

      <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-base">
        Sobji Bazar started with a simple idea: local grocery sellers deserve a
        modern online storefront, and families deserve a convenient way to buy
        fresh food from people they trust. We bring both sides together on one
        marketplace.
      </p>
      <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
        Customers can browse products from multiple local sellers, compare
        prices, add items to a single cart and choose a delivery slot that fits
        their day. Sellers get a complete dashboard to manage their store,
        upload products with detailed information, handle orders and run weekly
        offers — while our admin team keeps the marketplace verified and
        reliable.
      </p>

      <ul className="mt-6 space-y-3">
        {highlights.map((item) => (
          <li key={item} className="flex items-start gap-2.5 text-sm">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
            <span className="leading-relaxed text-foreground/80">{item}</span>
          </li>
        ))}
      </ul>

      <div className="mt-7 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border bg-secondary/60 p-4">
          <div className="flex items-center gap-2 text-primary">
            <CheckCircle2 className="size-4" />
            <h3 className="text-sm font-semibold">Our mission</h3>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            Make fresh, affordable groceries easily accessible online while
            helping local sellers grow.
          </p>
        </div>
        <div className="rounded-xl border bg-secondary/60 p-4">
          <div className="flex items-center gap-2 text-primary">
            <Sparkles className="size-4" />
            <h3 className="text-sm font-semibold">Our vision</h3>
          </div>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
            Become the most trusted neighbourhood grocery marketplace in
            Bangladesh.
          </p>
        </div>
      </div>

      <div className="mt-7 flex flex-wrap items-center gap-3 border-t pt-5">
        <p className="text-sm text-muted-foreground">
          Share and follow us on
        </p>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" aria-label="Facebook">
            <FaFacebookF />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Share">
            <Share2 />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Like">
            <ThumbsUp />
          </Button>
        </div>
      </div>
    </div>
  )
}
