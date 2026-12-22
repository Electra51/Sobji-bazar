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
    img: '/images/6029674.jpg',
    title: 'Fresh vegetables and fruits',
    className: 'col-span-1 row-span-1',
  },
  {
    id: '03',
    img: '/images/contact.jpg',
    title: 'Everyday grocery essentials',
    className: 'col-span-1 row-span-1',
  },
  {
    id: '04',
    img: '/images/shop1.jpg',
    title: 'Local sellers, one marketplace',
    className: 'col-span-2 row-span-1',
  },
  {
    id: '05',
    img: '/images/contact2.jpg',
    title: 'Fresh groceries for every home',
    className: 'col-span-1 row-span-1',
  },
]

export default function QuiltedImageList() {
  return (
    <PhotoProvider>
      <div className="grid h-[360px] w-full grid-cols-3 grid-rows-3 gap-2 sm:h-[460px]">
        {itemData.map((item) => (
          <PhotoView key={item.id} src={item.img}>
            <div
              className={`group relative overflow-hidden rounded-xl ${item.className}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.img}
                alt={item.title}
                loading="lazy"
                className="h-full w-full cursor-zoom-in object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
          </PhotoView>
        ))}
      </div>
    </PhotoProvider>
  )
}
