import React from 'react'
import CarouselImport from 'react-material-ui-carousel'
import Item from './Item'
import slider from '../../slider.json'
import type { SliderItem } from '../../types'

// react-material-ui-carousel is CJS with `__esModule: true`. Vite 8's dev
// optimizer exposes that module object as the default import, so unwrap it.
// In builds where interop is already applied this falls back to the component.
const Carousel =
  (CarouselImport as unknown as { default?: typeof CarouselImport }).default ??
  CarouselImport

function CarouselItem() {
  return (
    <Carousel>
      {slider.map((item) => (
        <Item key={item.id} item={item as SliderItem} />
      ))}
    </Carousel>
  )
}
export default CarouselItem
