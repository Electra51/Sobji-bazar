import type { Food } from '@/types'
import FoodCard from './FoodCard'

export default function AllFoods({ foods }: { foods: Food[] }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] justify-items-center gap-5 md:grid-cols-[repeat(auto-fit,minmax(400px,1fr))]">
      {foods.map((food) => (
        <FoodCard key={food._id} food={food} />
      ))}
    </div>
  )
}
