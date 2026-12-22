import type { Metadata } from 'next'

import AboutCta from '@/components/about/AboutCta'
import AboutHeader from '@/components/about/AboutHeader'
import AboutInfo from '@/components/about/AboutInfo'
import AboutSecond from '@/components/about/AboutSecond'

export const metadata: Metadata = {
  title: 'About Us',
  description:
    'Learn about Sobji Bazar — a multi-vendor grocery marketplace connecting local sellers with customers across Bangladesh.',
}

export default function AboutPage() {
  return (
    <div className="space-y-16 sm:space-y-20">
      <AboutHeader />
      <AboutSecond />
      <AboutInfo />
      <AboutCta />
    </div>
  )
}
