import Image from 'next/image'
import Link from 'next/link'
import { Dancing_Script } from 'next/font/google'

import HeroCarousel from './HeroCarousel'
import { api, formatPrice, safeApi } from '@/lib/api'

const script = Dancing_Script({
  subsets: ['latin'],
  weight: '700',
  display: 'swap',
})

export default async function Hero() {
  const priceData = await safeApi(() =>
    api.get<{ lowestPrice: number | null }>(
      '/api/v1/product/lowest-price',
    ),
  )
  const lowestPrice = priceData?.lowestPrice ?? null

  return (
    <section className="mx-auto w-full max-w-360 px-4 pt-4 sm:px-6 lg:px-8">
      <div className="grid gap-4 xl:grid-cols-[1.55fr_1fr]">
        <HeroCarousel
          lowestPrice={lowestPrice}
          scriptClassName={script.className}
        />

        {/* Promo cards */}
        <div className="grid gap-4">
          <Link
            href="/category/vegetables"
            className="group relative flex min-h-[190px] items-center overflow-hidden rounded-2xl bg-[#eef1f5] p-5 transition-shadow hover:shadow-md sm:p-6"
          >
            <div className="relative z-10 max-w-[58%]">
              <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground sm:text-xs">
                100% Organic &amp; Fresh
              </p>
              <h2 className="mt-1 text-xl font-bold text-foreground sm:text-2xl">
                Fresh Farm Vegetables
              </h2>
              {lowestPrice != null ? (
                <p className="mt-2 text-2xl font-bold text-red-600">
                  From {formatPrice(lowestPrice)}
                </p>
              ) : null}
              <span className="mt-4 inline-flex h-9 items-center rounded-full bg-white px-4 text-sm font-medium text-foreground shadow-sm transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                Shop Now
              </span>
            </div>

            <div className="absolute top-1/2 right-3 h-[84%] w-[40%] -translate-y-1/2 overflow-hidden rounded-xl sm:right-5">
              <Image
                src="/images/shop1.jpg"
                alt="Fresh vegetables at the market"
                fill
                sizes="(min-width: 1280px) 20vw, 40vw"
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
          </Link>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Link
              href="/shop"
              className="group relative flex min-h-[200px] flex-col overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 to-blue-800 p-5 text-white transition-shadow hover:shadow-md"
            >
              <div className="relative z-10 max-w-[64%]">
                <h2 className="text-lg font-bold sm:text-xl">Daily Grocery</h2>
                <p className="mt-1 text-xs text-blue-100">
                  Everything You Need
                </p>
                <span className="mt-4 inline-flex h-8 items-center rounded-full bg-white px-4 text-xs font-semibold text-blue-700 transition-colors group-hover:bg-blue-50">
                  Shop Now
                </span>
              </div>

              <div className="absolute right-2 bottom-2 h-[58%] w-[44%] overflow-hidden rounded-xl border-2 border-white/30 shadow-lg">
                <Image
                  src="/images/shop.jpg"
                  alt="Baskets of fresh vegetables"
                  fill
                  sizes="(min-width: 1280px) 15vw, 45vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
            </Link>

            <Link
              href="/category/fruits"
              className="group relative flex min-h-[200px] flex-col overflow-hidden rounded-2xl bg-gradient-to-br from-rose-100 to-pink-200 p-5 text-foreground transition-shadow hover:shadow-md"
            >
              <div className="relative z-10 max-w-[60%]">
                <h2 className="text-lg font-bold sm:text-xl">Seasonal Fruits</h2>
                <p className="mt-1 text-xs font-medium text-rose-700">
                  All Fresh &amp; Organic
                </p>
                <span className="mt-4 inline-flex h-8 items-center rounded-full bg-white px-4 text-xs font-semibold text-rose-700 shadow-sm transition-colors group-hover:bg-rose-50">
                  Shop Now
                </span>
              </div>

              <span className="absolute top-4 left-[52%] z-10 flex size-14 items-center justify-center rounded-full bg-red-600 text-center text-[11px] font-bold leading-tight text-white shadow-md">
                15%
                <br />
                OFF
              </span>

              <div className="absolute right-2 bottom-2 h-[62%] w-[42%] overflow-hidden rounded-xl shadow-md">
                <Image
                  src="/images/contact2.jpg"
                  alt="Fresh fruits and healthy food"
                  fill
                  sizes="(min-width: 1280px) 15vw, 42vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
