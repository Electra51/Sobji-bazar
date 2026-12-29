'use client'

import { PhotoProvider, PhotoView } from 'react-photo-view'
import 'react-photo-view/dist/react-photo-view.css'

interface QuiltedImage {
  id: string
  img: string
  title: string
  className: string
}

const itemData: QuiltedImage[] = [
  {
    id: '01',
    img: '/images/shop.jpg',
    title: 'Fresh produce at a local market',
    className: 'col-span-2 row-span-2',
  },
  {
    id: '02',
    img: '/images/shop1.jpg',
    title: 'Handpicked vegetables',
    className: 'col-span-1 row-span-1',
  },
  {
    id: '03',
    img: '/abut.webp',
    title: 'One basket of everyday essentials',
    className: 'col-span-1 row-span-1',
  },
]

export default function QuiltedImageList() {
  return (
    <PhotoProvider>
      <div className="grid h-[340px] w-full grid-cols-3 grid-rows-2 gap-2.5 sm:h-[440px] lg:h-[480px]">
        {itemData.map((item) => (
          <PhotoView key={item.id} src={item.img}>
            <div
              className={`group relative overflow-hidden rounded-2xl ${item.className}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.img}
                alt={item.title}
                loading="lazy"
                className="h-full w-full cursor-zoom-in object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/45 via-transparent to-transparent" />
              <p className="absolute bottom-3 left-3 right-3 line-clamp-2 text-[11px] font-semibold leading-snug text-white drop-shadow-sm sm:text-xs">
                {item.title}
              </p>
            </div>
          </PhotoView>
        ))}
      </div>
    </PhotoProvider>
  )
}
