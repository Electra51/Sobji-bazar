'use client'

import { useState } from 'react'
import { Minus, Plus, ShoppingCart } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { Food } from '@/types'

export default function FoodDetails({ food }: { food: Food }) {
  const [quantity, setQuantity] = useState(0)

  return (
    <div className="flex flex-col gap-10 md:flex-row md:items-start">
      <div className="flex-1">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={food.defaultImage}
          alt={food.title}
          className="mx-auto block w-full max-w-[400px] object-contain"
        />
      </div>

      <div className="flex-1 space-y-6">
        <h1 className="text-3xl font-semibold">{food.title}</h1>
        <p className="max-w-[450px] leading-7">{food.detail}</p>

        <div className="flex items-center gap-6">
          <p className="text-3xl">${food.price}</p>

          <div className="flex w-[130px] items-center justify-center gap-4 rounded-full border border-[#e1e1e1] py-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-7 rounded-full hover:text-primary"
              onClick={() => setQuantity((value) => value + 1)}
              aria-label="Increase quantity"
            >
              <Plus className="size-4" />
            </Button>
            <span className="w-5 text-center text-lg font-semibold">
              {quantity}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={cn(
                'size-7 rounded-full hover:text-primary',
                quantity === 0 && 'opacity-40',
              )}
              onClick={() => setQuantity((value) => Math.max(0, value - 1))}
              disabled={quantity === 0}
              aria-label="Decrease quantity"
            >
              <Minus className="size-4" />
            </Button>
          </div>
        </div>

        <Button className="w-full md:w-2/5">
          <ShoppingCart />
          Add To Cart
        </Button>
      </div>
    </div>
  )
}
