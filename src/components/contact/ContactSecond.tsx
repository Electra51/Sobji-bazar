import { Clock, Mail, MapPin, Phone } from 'lucide-react'
import { getTranslations } from 'next-intl/server'

const contacts = [
  { icon: Mail, key: 'mail', value: 'support@pachmisheli.com', href: 'mailto:support@pachmisheli.com' },
  { icon: Phone, key: 'call', value: '+9888-256-666', href: 'tel:+9888256666' },
  { icon: MapPin, key: 'visit', value: 'dhaka', href: null },
]

export default async function ContactSecond() {
  const t = await getTranslations('contact')
  const topbar = await getTranslations('topbar')
  return (
    <section className="mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {contacts.map((contact) => (
          <div
            key={contact.key}
            className="flex items-start gap-4 rounded-xl border bg-card p-5 transition-shadow hover:shadow-md sm:p-6"
          >
            <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <contact.icon className="size-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-semibold text-foreground">
                {t(`${contact.key}Title`)}
              </h2>
              {contact.href ? (
                <a
                  href={contact.href}
                  className="mt-1 block truncate text-sm font-medium text-primary hover:underline"
                >
                  {contact.key === 'visit' ? topbar('locations.dhaka') : contact.value}
                </a>
              ) : (
                <p className="mt-1 text-sm font-medium text-foreground">
                  {contact.key === 'visit' ? topbar('locations.dhaka') : contact.value}
                </p>
              )}
              <p className="mt-1.5 flex items-start gap-1.5 text-sm leading-relaxed text-muted-foreground">
                {contact.href ? (
                  <Clock className="mt-0.5 size-3.5 shrink-0" />
                ) : null}
                {t(`${contact.key}Desc`)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
