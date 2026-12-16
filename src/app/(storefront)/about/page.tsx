import type { Metadata } from 'next'

import AboutHeader from '@/components/about/AboutHeader'
import AboutInfo from '@/components/about/AboutInfo'
import AboutSecond from '@/components/about/AboutSecond'

export const metadata: Metadata = {
  title: 'About Us',
  description: 'Learn more about Sobji Bazar and the facilities we provide.',
}

export default function AboutPage() {
  return (
    <div className="space-y-20">
      <AboutHeader />
      <AboutSecond />
      <AboutInfo />
    </div>
  )
}
