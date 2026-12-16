import Footer from '@/components/layout/Footer'
import Header from '@/components/layout/Header'
import HeaderTwo from '@/components/layout/HeaderTwo'
import TopLocationBar from '@/components/layout/TopLocationBar'

export default function StorefrontLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <TopLocationBar />
      <Header />
      <HeaderTwo />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  )
}
