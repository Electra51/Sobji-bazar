'use client'

import { PhotoProvider, PhotoView } from 'react-photo-view'
import 'react-photo-view/dist/react-photo-view.css'

interface QuiltedImage {
  id: string
  img: string
  title: string
  rows?: number
  cols?: number
}

const itemData: QuiltedImage[] = [
  {
    id: '01',
    img: 'https://images.unsplash.com/photo-1557844352-761f2565b576?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60',
    title: 'Breakfast',
    rows: 2,
    cols: 2,
  },
  {
    id: '02',
    img: 'https://images.unsplash.com/photo-1618914059174-40767c46f838?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60',
    title: 'Burger',
  },
  {
    id: '03',
    img: 'https://images.unsplash.com/photo-1559742811-822873691df8?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60',
    title: 'Seafood',
  },
  {
    id: '04',
    img: 'https://images.unsplash.com/photo-1580201092675-a0a6a6cafbb1?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60',
    title: 'Coffee',
    cols: 2,
  },
  {
    id: '05',
    img: 'https://images.unsplash.com/photo-1603431777782-912e3b76f60d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60',
    title: 'Ginger',
    cols: 2,
  },
  {
    id: '06',
    img: 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62',
    title: 'Honey',
    rows: 2,
    cols: 2,
  },
  {
    id: '07',
    img: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60',
    title: 'Fruit',
  },
  {
    id: '08',
    img: 'https://images.unsplash.com/photo-1518756131217-31eb79b20e8f',
    title: 'Fern',
  },
]

function sizedImage(url: string, cols = 1, rows = 1) {
  const separator = url.includes('?') ? '&' : '?'
  const width = 250 * cols
  const height = 250 * rows

  return `${url}${separator}w=${width}&h=${height}&fit=crop&auto=format`
}

export default function QuiltedImageList() {
  return (
    <PhotoProvider>
      <div className="grid h-[450px] w-full grid-cols-4 grid-rows-4 gap-1 overflow-hidden">
        {itemData.map((item) => (
          <PhotoView key={item.id} src={item.img}>
            <div
              className="overflow-hidden"
              style={{
                gridColumn: `span ${item.cols ?? 1}`,
                gridRow: `span ${item.rows ?? 1}`,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={sizedImage(item.img, item.cols, item.rows)}
                alt={item.title}
                loading="lazy"
                className="h-full w-full cursor-zoom-in object-cover"
              />
            </div>
          </PhotoView>
        ))}
      </div>
    </PhotoProvider>
  )
}
