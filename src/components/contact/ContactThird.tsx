'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import { Link } from '@/i18n/navigation'
import emailjs from '@emailjs/browser'
import {
  BadgePercent,
  CheckCircle2,
  ChevronRight,
  Loader2,
  Mail,
  Phone,
  Send,
  ShoppingBag,
  Store,
} from 'lucide-react'
import toast from 'react-hot-toast'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

const SERVICE_ID =
  process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID ?? 'service_d9faccj'
const TEMPLATE_ID =
  process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID ?? 'template_2oa1jeh'
const PUBLIC_KEY =
  process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY ?? '0HO9JkdAyZAmoCA3y'

const quickHelpLinks = [
  {
    href: '/account/orders',
    label: 'Track your order',
    description: 'View order status and history',
    icon: ShoppingBag,
  },
  {
    href: '/weekly-discount',
    label: 'Weekly discounts',
    description: 'See this week’s best offers',
    icon: BadgePercent,
  },
  {
    href: '/become-seller',
    label: 'Become a seller',
    description: 'Open your online store today',
    icon: Store,
  },
]

export default function ContactThird() {
  const formRef = useRef<HTMLFormElement>(null)
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)

  const handleContactSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault()

    if (submitting) return

    setSubmitting(true)

    try {
      await emailjs.sendForm(
        SERVICE_ID,
        TEMPLATE_ID,
        event.currentTarget,
        PUBLIC_KEY,
      )
      formRef.current?.reset()
      setSent(true)
      toast.success('Message sent successfully')
    } catch (error) {
      console.error(error)
      toast.error('Could not send your message. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="p-5 sm:p-7">
          {sent ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <div className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                <CheckCircle2 className="size-7" />
              </div>
              <h2 className="mt-4 text-2xl font-bold tracking-tight">
                Message sent!
              </h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
                Thanks for reaching out. Our team has received your message and
                will get back to you as soon as possible.
              </p>
              <Button
                type="button"
                variant="outline"
                className="mt-5"
                onClick={() => setSent(false)}
              >
                Send another message
              </Button>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Mail className="size-5" />
                </span>
                <div>
                  <h2 className="text-xl font-bold tracking-tight">
                    Send us a message
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Fill out the form and we&apos;ll get back to you soon.
                  </p>
                </div>
              </div>

              <form
                ref={formRef}
                onSubmit={handleContactSubmit}
                className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2"
              >
                <div className="space-y-1.5">
                  <Label htmlFor="name">Full name</Label>
                  <Input
                    id="name"
                    type="text"
                    name="name"
                    placeholder="Your full name"
                    autoComplete="name"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    name="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="subject">Subject</Label>
                  <Input
                    id="subject"
                    type="text"
                    name="subject"
                    placeholder="How can we help?"
                    required
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="message">Message</Label>
                  <Textarea
                    id="message"
                    name="message"
                    rows={5}
                    placeholder="Write your message here…"
                    required
                  />
                </div>

                <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-muted-foreground">
                    We&apos;ll only use your details to respond to your
                    message.
                  </p>
                  <Button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-full sm:w-auto sm:px-6"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        Sending…
                      </>
                    ) : (
                      <>
                        <Send className="size-4" />
                        Send message
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </>
          )}
        </Card>

        <div className="space-y-6">
          <Card className="p-5 sm:p-6">
            <h2 className="text-lg font-bold tracking-tight">Quick help</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Jump straight to the most common requests.
            </p>

            <nav className="mt-4 flex flex-col gap-1" aria-label="Quick help">
              {quickHelpLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="group flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-primary/5"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <link.icon className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-foreground">
                      {link.label}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {link.description}
                    </span>
                  </span>
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5" />
                </Link>
              ))}
            </nav>
          </Card>

          <div className="relative overflow-hidden rounded-xl border">
            <div className="relative h-44 w-full sm:h-52">
              <Image
                src="/images/contact2.jpg"
                alt="Pachmisheli customer support"
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
            </div>
            <div className="absolute right-4 bottom-4 left-4 flex flex-wrap items-center justify-between gap-3 text-white">
              <div>
                <p className="text-sm font-semibold">Need urgent help?</p>
                <p className="text-xs text-white/80">
                  Call our hotline — we&apos;re here 10 AM to 10 PM.
                </p>
              </div>
              <Button
                asChild
                size="sm"
                className="rounded-full bg-white text-foreground hover:bg-white/90"
              >
                <a href="tel:+9888256666">
                  <Phone className="size-3.5" />
                  Call now
                </a>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
