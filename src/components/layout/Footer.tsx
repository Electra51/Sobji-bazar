'use client'

import { type FormEvent, useState } from 'react'
import Link from 'next/link'
import { Mail, MapPin, Phone, Send, ShieldCheck } from 'lucide-react'
import toast from 'react-hot-toast'
import { FaFacebookF, FaInstagram, FaTwitter } from 'react-icons/fa'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

const quickLinks = [
  { href: '/', label: 'Home' },
  { href: '/shop', label: 'Shop' },
  { href: '/weekly-discount', label: 'Weekly Discount' },
  { href: '/about', label: 'About Us' },
  { href: '/contact', label: 'Contact' },
]

const sellerLinks = [
  { href: '/become-seller', label: 'Become a Seller' },
  { href: '/seller', label: 'Seller Dashboard' },
  { href: '/seller/offers', label: 'Weekly Offers' },
  { href: '/login?redirect=/seller', label: 'Seller Sign In' },
]

const customerLinks = [
  { href: '/account', label: 'My Account' },
  { href: '/account/orders', label: 'My Orders' },
  { href: '/account/addresses', label: 'Delivery Address' },
  { href: '/cart', label: 'Shopping Cart' },
]

function LinkColumn({
  title,
  links,
}: {
  title: string
  links: { href: string; label: string }[]
}) {
  return (
    <div>
      <h3 className="text-sm font-semibold uppercase tracking-wide text-white">
        {title}
      </h3>
      <span className="mt-2 mb-4 block h-0.5 w-8 rounded-full bg-primary" />
      <ul className="space-y-2.5 text-sm">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="text-white/65 transition-colors hover:text-[#a3c35a]"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Footer() {
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  const subscribe = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const value = email.trim()

    if (!/^\S+@\S+\.\S+$/.test(value)) {
      toast.error('Please enter a valid email address.')
      return
    }

    setSubscribed(true)
    setEmail('')
    toast.success('Thanks for subscribing to Pachmisheli updates!')
  }

  return (
    <footer className="mt-20 border-t border-white/10 bg-[#141414] text-white">
      <div className="mx-auto w-full max-w-360 px-4 py-12 sm:px-6 md:py-16 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_0.75fr_0.9fr_0.85fr_1.25fr]">
          <div>
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white p-1.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/logo.svg"
                  alt="Pachmisheli logo"
                  className="h-full w-full object-contain"
                />
              </span>
              <span className="flex flex-col leading-tight">
                <span className="text-lg font-extrabold tracking-tight text-white">
                  Pachmisheli
                </span>
                <span className="text-[10px] font-medium text-white/60">
                  All fresh groceries, in one basket
                </span>
              </span>
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-6 text-white/60">
              All fresh groceries, in one basket — a multi-vendor marketplace
              connecting local sellers with customers across Bangladesh.
            </p>

            <ul className="mt-5 space-y-2.5 text-sm text-white/65">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-[#a3c35a]" />
                Dhaka, Bangladesh
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 size-4 shrink-0 text-[#a3c35a]" />
                +9888-256-666
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 size-4 shrink-0 text-[#a3c35a]" />
                support@pachmisheli.com
              </li>
            </ul>

            <div className="mt-5 flex items-center gap-2">
              <a
                href="#"
                aria-label="Facebook"
                className="flex size-9 items-center justify-center rounded-full border border-white/15 text-white/70 transition-colors hover:border-primary hover:bg-primary hover:text-white"
              >
                <FaFacebookF className="size-3.5" />
              </a>
              <a
                href="#"
                aria-label="Twitter"
                className="flex size-9 items-center justify-center rounded-full border border-white/15 text-white/70 transition-colors hover:border-primary hover:bg-primary hover:text-white"
              >
                <FaTwitter className="size-3.5" />
              </a>
              <a
                href="#"
                aria-label="Instagram"
                className="flex size-9 items-center justify-center rounded-full border border-white/15 text-white/70 transition-colors hover:border-primary hover:bg-primary hover:text-white"
              >
                <FaInstagram className="size-3.5" />
              </a>
            </div>
          </div>

          <LinkColumn title="Quick Links" links={quickLinks} />
          <LinkColumn title="For Sellers" links={sellerLinks} />
          <LinkColumn title="Customer Care" links={customerLinks} />

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-white">
              Newsletter
            </h3>
            <span className="mt-2 mb-4 block h-0.5 w-8 rounded-full bg-primary" />
            <p className="text-sm leading-6 text-white/60">
              Get weekly deals, fresh arrivals and seller updates straight to
              your inbox.
            </p>

            {subscribed ? (
              <p className="mt-4 rounded-md border border-primary/40 bg-primary/15 px-3 py-2.5 text-sm text-[#c5dd8f]">
                You&apos;re subscribed! Watch your inbox for our next weekly
                deals.
              </p>
            ) : (
              <form className="mt-4 flex flex-col gap-2.5" onSubmit={subscribe}>
                <Input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Enter your email"
                  aria-label="Email for newsletter"
                  required
                  className="h-10 border-white/15 bg-white/5 text-white placeholder:text-white/40 focus-visible:border-primary focus-visible:ring-primary/30"
                />
                <Button
                  type="submit"
                  className="h-10 w-full bg-primary text-white hover:bg-primary/90 sm:w-fit sm:px-5"
                >
                  <Send className="size-4" />
                  Subscribe
                </Button>
              </form>
            )}

            <p className="mt-3 text-xs text-white/40">
              No spam. Unsubscribe anytime.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/45 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} Pachmisheli. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="size-3.5 text-[#a3c35a]" />
              Cash on Delivery available
            </span>
            <span>All fresh groceries, in one basket.</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
