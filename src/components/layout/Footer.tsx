'use client'

import { type FormEvent, useState } from 'react'
import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { Mail, MapPin, Phone, Send, ShieldCheck } from 'lucide-react'
import toast from 'react-hot-toast'
import { FaFacebookF, FaInstagram, FaTwitter } from 'react-icons/fa'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

const quickLinks = [
  { href: '/', labelKey: 'common.home' },
  { href: '/shop', labelKey: 'common.shop' },
  { href: '/weekly-discount', labelKey: 'common.weeklyDiscount' },
  { href: '/about', labelKey: 'common.aboutUs' },
  { href: '/contact', labelKey: 'common.contact' },
]

const sellerLinks = [
  { href: '/become-seller', labelKey: 'common.becomeSeller' },
  { href: '/seller', labelKey: 'footer.sellerDashboard' },
  { href: '/seller/offers', labelKey: 'footer.weeklyOffers' },
  { href: '/login?redirect=/seller', labelKey: 'footer.sellerSignIn' },
]

const customerLinks = [
  { href: '/account', labelKey: 'common.myAccount' },
  { href: '/account/orders', labelKey: 'footer.myOrders' },
  { href: '/account/addresses', labelKey: 'footer.deliveryAddress' },
  { href: '/cart', labelKey: 'footer.shoppingCart' },
]

function LinkColumn({
  title,
  links,
  t,
}: {
  title: string
  links: { href: string; labelKey: string }[]
  t: (key: string) => string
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
              {t(link.labelKey)}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Footer() {
  const t = useTranslations()
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  const subscribe = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const value = email.trim()

    if (!/^\S+@\S+\.\S+$/.test(value)) {
      toast.error(t('footer.invalidEmail'))
      return
    }

    setSubscribed(true)
    setEmail('')
    toast.success(t('footer.subscribeSuccess'))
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
                  alt={`${t('common.brand')} logo`}
                  className="h-full w-full object-contain"
                />
              </span>
              <span className="flex flex-col leading-tight">
                <span className="text-lg font-extrabold tracking-tight text-white">
                  {t('common.brand')}
                </span>
                <span className="text-[10px] font-medium text-white/60">
                  {t('common.tagline')}
                </span>
              </span>
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-6 text-white/60">
              {t('footer.description')}
            </p>

            <ul className="mt-5 space-y-2.5 text-sm text-white/65">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-[#a3c35a]" />
                {t('topbar.locations.dhaka')}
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

          <LinkColumn title={t('footer.quickLinks')} links={quickLinks} t={t} />
          <LinkColumn title={t('footer.forSellers')} links={sellerLinks} t={t} />
          <LinkColumn title={t('footer.customerCare')} links={customerLinks} t={t} />

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-white">
              {t('footer.newsletter')}
            </h3>
            <span className="mt-2 mb-4 block h-0.5 w-8 rounded-full bg-primary" />
            <p className="text-sm leading-6 text-white/60">
              {t('footer.newsletterDesc')}
            </p>

            {subscribed ? (
              <p className="mt-4 rounded-md border border-primary/40 bg-primary/15 px-3 py-2.5 text-sm text-[#c5dd8f]">
                {t('footer.subscribedNote')}
              </p>
            ) : (
              <form className="mt-4 flex flex-col gap-2.5" onSubmit={subscribe}>
                <Input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder={t('footer.emailPlaceholder')}
                  aria-label={t('footer.emailAria')}
                  required
                  className="h-10 border-white/15 bg-white/5 text-white placeholder:text-white/40 focus-visible:border-primary focus-visible:ring-primary/30"
                />
                <Button
                  type="submit"
                  className="h-10 w-full bg-primary text-white hover:bg-primary/90 sm:w-fit sm:px-5"
                >
                  <Send className="size-4" />
                  {t('footer.subscribe')}
                </Button>
              </form>
            )}

            <p className="mt-3 text-xs text-white/40">
              {t('footer.noSpam')}
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/45 sm:flex-row sm:items-center">
          <p>{t('footer.rights', { year: new Date().getFullYear() })}</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="size-3.5 text-[#a3c35a]" />
              {t('footer.cod')}
            </span>
            <span>{t('common.tagline')}</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
