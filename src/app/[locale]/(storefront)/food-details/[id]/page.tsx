import { redirect } from 'next/navigation'

interface FoodDetailsPageProps {
  params: Promise<{ id: string }>
}

export default async function LegacyFoodDetailsPage({
  params,
}: FoodDetailsPageProps) {
  const { id } = await params
  redirect(`/product/${encodeURIComponent(id)}`)
}
