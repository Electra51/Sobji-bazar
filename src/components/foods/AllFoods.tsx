import type { Product } from '@/types/api'
import FoodCard from './FoodCard'

export default function AllFoods({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
      {products.map((product) => (
        <FoodCard key={product.id} product={product} />
      ))}
    </div>
  )
}
