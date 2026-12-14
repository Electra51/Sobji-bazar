import type { Product } from '@/types/api'
import FoodCard from './FoodCard'

export default function AllFoods({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] justify-items-center gap-5 md:grid-cols-[repeat(auto-fit,minmax(400px,1fr))]">
      {products.map((product) => (
        <FoodCard key={product.id} product={product} />
      ))}
    </div>
  )
}
