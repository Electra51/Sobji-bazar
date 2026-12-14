import Footer from '@/components/layout/Footer'
import Header from '@/components/layout/Header'
import HeaderTwo from '@/components/layout/HeaderTwo'

export default function StorefrontLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <HeaderTwo />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  )
}
