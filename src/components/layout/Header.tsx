'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Heart, Menu, Search } from 'lucide-react'

import AuthButtons from '@/components/auth/AuthButtons'
import CartButton from '@/components/cart/CartButton'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { api } from '@/lib/api'
import type { Category } from '@/types/api'

export default function Header() {
  const [categories, setCategories] = useState<Category[]>([])
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)

  useEffect(() => {
    let active = true

    api
      .get<Category[]>('/api/v1/category')
      .then((data) => {
        if (active) {
          setCategories(data)
        }
      })
      .catch(() => {
        if (active) {
          setCategories([])
        }
      })

    return () => {
      active = false
    }
  }, [])

  return (
    <div className="border-b bg-background">
      <div className="mx-auto w-full max-w-360 px-4 sm:px-6 lg:px-8">
        <div className="relative flex flex-wrap items-center gap-3 py-3 lg:flex-nowrap">
          {/* All + search — mobile second row, desktop centered */}
          <div className="order-2 flex w-full min-w-0 items-center gap-2 lg:absolute lg:top-1/2 lg:left-1/2 lg:order-2 lg:w-[420px] lg:-translate-x-1/2 lg:-translate-y-1/2 lg:justify-center">
            <Sheet open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" className="gap-1.5 px-3">
                  <Menu className="size-4" />
                  <span className="text-sm font-semibold">All</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[280px] p-0">
                <SheetHeader className="border-b">
                  <SheetTitle className="flex items-center gap-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="https://i.ibb.co/GCBw69Z/Mask-group.png"
                      alt=""
                      className="h-10 w-10 object-contain"
                    />
                    <span className="italic">SOBJI BAZAR</span>
                  </SheetTitle>
                </SheetHeader>

                <div className="flex-1 overflow-y-auto px-4 pb-4">
                  <h2 className="my-3 rounded-md bg-primary px-3 py-2 text-center text-sm font-semibold text-primary-foreground">
                    All Category
                  </h2>
                  <nav className="flex flex-col gap-2">
                    {categories.map((category) => (
                      <Button
                        key={category.id}
                        asChild
                        className="w-full justify-center"
                      >
                        <Link
                          href={`/category/${category.slug}`}
                          onClick={() => setIsDrawerOpen(false)}
                        >
                          {category.name}
                        </Link>
                      </Button>
                    ))}
                    {categories.length === 0 && (
                      <p className="py-4 text-center text-sm text-muted-foreground">
                        Categories will appear when the API is available.
                      </p>
                    )}
                  </nav>
                </div>
              </SheetContent>
            </Sheet>

            <div className="relative min-w-0 flex-1 lg:max-w-xs">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search…"
                aria-label="Search"
                className="h-9 pl-9"
              />
            </div>
          </div>

          {/* Logo on the left */}
          <Link
            href="/"
            className="order-1 flex shrink-0 items-center gap-2"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://i.ibb.co/GCBw69Z/Mask-group.png"
              alt="Sobji Bazar logo"
              className="h-10 w-10 object-contain"
            />
            <span className="font-bold italic text-foreground">
              SOBJI BAZAR
            </span>
          </Link>

          {/* Right actions */}
          <div className="order-1 ml-auto flex items-center gap-1 sm:gap-2 lg:order-3">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Wishlist"
              className="hidden sm:inline-flex"
            >
              <Heart />
            </Button>
            <CartButton />
            <AuthButtons />
          </div>
        </div>
      </div>
    </div>
  )
}
