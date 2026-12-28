import Link from 'next/link'
import { Clock, Headphones, Mail, Phone } from 'lucide-react'

import { Button } from '@/components/ui/button'

export default function ContactFirst() {
  return (
    <section className="relative w-full overflow-hidden bg-gradient-to-br from-secondary via-background to-accent">
      <div className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-primary/10" />
      <div className="pointer-events-none absolute -bottom-28 -left-20 size-72 rounded-full bg-primary/5" />

      <div className="relative mx-auto w-full max-w-360 px-4 py-14 text-center sm:px-6 lg:px-8 lg:py-20">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary">
          <Headphones className="size-3.5" />
          Contact Us
        </span>

        <h1 className="mx-auto mt-4 max-w-2xl text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
          How can we help you today?
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          Have a question about an order, a product or selling on Pachmisheli?
          Send us a message and our team will get back to you as soon as
          possible.
        </p>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg" className="rounded-full">
            <a href="tel:+9888256666">
              <Phone className="size-4" />
              Call hotline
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
              Email us
            </a>
          </Button>
        </div>

        <p className="mt-6 inline-flex items-center gap-1.5 text-xs text-muted-foreground sm:text-sm">
          <Clock className="size-3.5 text-primary" />
          Support hours: 10:00 AM – 10:00 PM · 7 days a week
        </p>

        <div className="mt-6">
          <Link
            href="/become-seller"
            className="text-sm font-medium text-primary hover:underline"
          >
            Want to sell on Pachmisheli? Learn more →
          </Link>
        </div>
      </div>
    </section>
  )
}
