'use client'

import { useEffect, useState } from 'react'
import { useLocale } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { ChevronLeft, ChevronRight } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { normalizeShopHref } from '@/lib/links'
import { localize } from '@/lib/content'
import { cn } from '@/lib/utils'
import type { Banner } from '@/types/api'

interface HeroCarouselProps {
  slides: Banner[]
  lowestPrice: number | null
  scriptClassName: string
}

export default function HeroCarousel({
  slides,
  lowestPrice,
  scriptClassName,
}: HeroCarouselProps) {
  const locale = useLocale()
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused || slides.length <= 1) return

    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % slides.length)
    }, 6000)

    return () => window.clearInterval(timer)
  }, [paused, slides.length])

  useEffect(() => {
    if (index >= slides.length) {
      setIndex(0)
    }
  }, [index, slides.length])

  const goTo = (nextIndex: number) => {
    if (slides.length === 0) return
    setIndex((nextIndex + slides.length) % slides.length)
  }

  if (slides.length === 0) {
    return null
  }

  const activeSlide = slides[index] ?? slides[0]

  return (
    <div
      className="relative h-[380px] overflow-hidden rounded-2xl sm:h-[440px]"
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured grocery promotions"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {slides.map((slide, slideIndex) => {
        const active = slideIndex === index
        const isDark = slide.theme === 'dark'
        const Heading = slideIndex === 0 ? 'h1' : 'h2'
        const resolvedPrice =
          slide.price ?? (slide.priceLabel ? lowestPrice : null)

        return (
          <div
            key={slide.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${slideIndex + 1} of ${slides.length}`}
            aria-hidden={!active}
            className={cn(
              'absolute inset-0 transition-opacity duration-700',
              active ? 'z-10 opacity-100' : 'pointer-events-none opacity-0',
              isDark ? 'bg-black' : 'bg-[#f7f6f1]',
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={slide.image}
              alt={localize(locale, slide.title, slide.titleBn)}
              fetchPriority={slideIndex === 0 ? 'high' : 'auto'}
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
            <div
              className="absolute inset-0"
              style={{
                background: isDark
                  ? 'linear-gradient(to right, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.44) 36%, rgba(0,0,0,0.14) 58%, rgba(0,0,0,0.02) 78%, rgba(0,0,0,0) 100%)'
                  : 'linear-gradient(to right, rgba(247,246,241,0.92) 0%, rgba(247,246,241,0.78) 34%, rgba(247,246,241,0.34) 54%, rgba(247,246,241,0.06) 72%, rgba(247,246,241,0) 88%)',
              }}
            />

            <div className="relative z-10 flex h-full w-full flex-col items-start justify-center p-6 sm:p-10 lg:p-12">
              {slide.badge ? (
                <span
                  className="inline-flex w-fit items-center bg-red-600 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-white sm:text-xs"
                  style={{
                    clipPath:
                      'polygon(0 0, 100% 0, calc(100% - 12px) 50%, 100% 100%, 0 100%)',
                  }}
                >
                  {localize(locale, slide.badge, slide.badgeBn)}
                </span>
              ) : null}

              <Heading
                className={cn(
                  scriptClassName,
                  'mt-4 text-5xl leading-[1.1] sm:text-6xl lg:text-7xl',
                  isDark ? 'text-white' : 'text-foreground',
                )}
              >
                {localize(locale, slide.title, slide.titleBn)}
              </Heading>

              {slide.subtitle ? (
                <p
                  className={cn(
                    'mt-2 text-xl font-semibold sm:text-2xl',
                    isDark ? 'text-lime-300' : 'text-primary',
                  )}
                >
                  {localize(locale, slide.subtitle, slide.subtitleBn)}
                </p>
              ) : null}

              {resolvedPrice != null ? (
                <div className="mt-5">
                  {slide.priceLabel ? (
                    <p
                      className={cn(
                        'text-xs font-medium uppercase tracking-wide',
                        isDark ? 'text-white/70' : 'text-muted-foreground',
                      )}
                    >
                      {slide.priceLabel}
                    </p>
                  ) : null}
                  <p
                    className={cn(
                      'mt-1 text-3xl font-bold sm:text-4xl',
                      isDark ? 'text-white' : 'text-foreground',
                    )}
                  >
                    ৳{resolvedPrice.toFixed(2)}
                  </p>
                </div>
              ) : null}

              <div className="mt-6">
                <Button
                  asChild
                  size="lg"
                  className={cn(
                    'rounded-full px-7',
                    isDark && 'bg-white text-foreground hover:bg-white/90',
                  )}
                >
                  <Link href={normalizeShopHref(slide.href)}>
                    {localize(locale, slide.ctaLabel, slide.ctaLabelBn) || 'Shop Now'}
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        )
      })}

      {slides.length > 1 ? (
        <div className="absolute right-4 bottom-4 z-20 flex items-center gap-2">
          <button
            type="button"
            onClick={() => goTo(index - 1)}
            aria-label="Previous slide"
            className="flex size-8 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur transition-colors hover:bg-black/60"
          >
            <ChevronLeft className="size-4" />
          </button>

          <div className="flex items-center gap-1.5 rounded-full bg-black/40 px-2.5 py-1.5 backdrop-blur">
            {slides.map((slide, slideIndex) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => goTo(slideIndex)}
                aria-label={`Go to slide ${slideIndex + 1}`}
                aria-current={slideIndex === index}
                className={cn(
                  'h-1.5 rounded-full transition-all',
                  slideIndex === index
                    ? 'w-5 bg-white'
                    : 'w-1.5 bg-white/50',
                )}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => goTo(index + 1)}
            aria-label="Next slide"
            className="flex size-8 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur transition-colors hover:bg-black/60"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      ) : (
        <span className="sr-only">Showing slide: {activeSlide.title}</span>
      )}
    </div>
  )
}
