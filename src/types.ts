export interface FoodCategory {
  _id: string
  category: string
}

export interface Food {
  _id: string
  title: string
  detail: string
  defaultImage: string
  price: number
  weight?: string
}

export interface SliderItem {
  id: string
  Title: string
  describe: string
  img: string
}
