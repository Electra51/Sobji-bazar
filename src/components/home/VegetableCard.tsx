import Link from 'next/link'

import { Card } from '@/components/ui/card'
import type { Food } from '@/types'

export default function VegetableCard({ vegetable }: { vegetable: Food }) {
  return (
    <Link href={`/food-details/${vegetable._id}`} className="block">
      <Card className="gap-2 overflow-hidden py-0 transition-shadow hover:shadow-md">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={vegetable.defaultImage}
          alt={vegetable.title}
          className="h-40 w-full object-cover"
        />
        <div className="space-y-1 px-3 pb-4 text-center">
          <h3 className="text-lg font-semibold">{vegetable.title}</h3>
          <p className="text-sm text-muted-foreground">{vegetable.weight}</p>
          <p className="text-sm text-muted-foreground">
            Price: {vegetable.price}
          </p>
        </div>
      </Card>
    </Link>
  )
}
