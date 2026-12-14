import type { Metadata } from 'next'

import ContactFirst from '@/components/contact/ContactFirst'
import ContactSecond from '@/components/contact/ContactSecond'
import ContactThird from '@/components/contact/ContactThird'

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Get in touch with the Sobji Bazar team.',
}

export default function ContactPage() {
  return (
    <div className="space-y-20">
      <ContactFirst />
      <ContactSecond />
      <ContactThird />
    </div>
  )
}
