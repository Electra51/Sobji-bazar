'use client'

import { useState } from 'react'
import { ChevronDown, Heart, Share2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export default function HeroCard() {
  const [expanded, setExpanded] = useState(false)

  return (
    <Card className="max-h-[70vh] gap-0 overflow-hidden py-0">
      <CardHeader className="py-4">
        <CardTitle>Deal of the week</CardTitle>
      </CardHeader>

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="https://cdn.pixabay.com/photo/2016/03/05/19/02/broccoli-1238250__340.jpg"
        alt="Fresh broccoli"
        className="h-48 w-full object-cover"
      />

      <CardContent className="py-4">
        <p className="text-sm text-muted-foreground">
          This impressive paella is a perfect party dish and a fun meal to cook
          together with your guests. Add 1 cup of frozen peas along with the
          mussels, if you like.
        </p>
      </CardContent>

      <div className="flex items-center gap-1 border-t px-4 py-2">
        <Button variant="ghost" size="icon" aria-label="Add to favorites">
          <Heart />
        </Button>
        <Button variant="ghost" size="icon" aria-label="Share">
          <Share2 />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="ml-auto"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          aria-label="Show more"
        >
          <ChevronDown
            className={cn(
              'transition-transform duration-200',
              expanded && 'rotate-180',
            )}
          />
        </Button>
      </div>

      {expanded && (
        <CardContent className="space-y-3 overflow-y-auto py-4 text-sm">
          <p className="font-medium">Method:</p>
          <p>
            Heat 1/2 cup of the broth in a pot until simmering, add saffron and
            set aside for 10 minutes.
          </p>
          <p>
            Heat oil in a (14- to 16-inch) paella pan or a large, deep skillet
            over medium-high heat. Add chicken, shrimp and chorizo, and cook,
            stirring occasionally until lightly browned, 6 to 8 minutes.
            Transfer shrimp to a large plate and set aside, leaving chicken and
            chorizo in the pan.
          </p>
          <p>
            Add rice and stir very gently to distribute. Top with artichokes and
            peppers, and cook without stirring, until most of the liquid is
            absorbed, 15 to 18 minutes.
          </p>
          <p>Set aside off of the heat to let rest for 10 minutes, then serve.</p>
        </CardContent>
      )}
    </Card>
  )
}
