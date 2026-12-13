'use client'

import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

import { Button } from '@/components/ui/button'
import sliderData from '@/data/slider.json'
import { cn } from '@/lib/utils'
import type { SliderItem } from '@/types'

const slides = sliderData as SliderItem[]

export default function Carousel() {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % slides.length)
    }, 6000)

    return () => window.clearInterval(timer)
  }, [])

  const goTo = (direction: number) => {
    setIndex(
      (current) => (current + direction + slides.length) % slides.length,
    )
  }

  return (
    <div className="relative h-[70vh] min-h-[420px] w-full overflow-hidden rounded-xl bg-muted">
      <div
        className="flex h-full transition-transform duration-500 ease-out"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {slides.map((slide) => (
          <div key={slide.id} className="relative h-full w-full shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={slide.img}
              alt={slide.Title}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-white/85 via-white/35 to-transparent" />
            <div className="absolute top-1/2 left-6 max-w-[80%] -translate-y-1/2 space-y-3 sm:left-10 sm:max-w-[50%]">
              <h2 className="text-2xl font-semibold text-foreground sm:text-3xl">
                {slide.Title}
              </h2>
              <p className="text-sm text-foreground/80 sm:text-base">
                {slide.describe}
              </p>
              <Button>Let&apos;s Start</Button>
            </div>
          </div>
        ))}
      </div>

      <Button
        type="button"
        variant="secondary"
        size="icon"
        onClick={() => goTo(-1)}
        aria-label="Previous slide"
        className="absolute top-1/2 left-3 -translate-y-1/2 rounded-full opacity-90"
      >
        <ChevronLeft />
      </Button>
      <Button
        type="button"
        variant="secondary"
        size="icon"
        onClick={() => goTo(1)}
        aria-label="Next slide"
        className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full opacity-90"
      >
        <ChevronRight />
      </Button>

      <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
        {slides.map((slide, slideIndex) => (
          <button
            key={slide.id}
            type="button"
            onClick={() => setIndex(slideIndex)}
            aria-label={`Go to slide ${slideIndex + 1}`}
            className={cn(
              'h-2.5 rounded-full bg-white/70 transition-all',
              slideIndex === index ? 'w-6 bg-white' : 'w-2.5',
            )}
          />
        ))}
      </div>
    </div>
  )
}
