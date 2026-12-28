import { redirect } from 'next/navigation'

interface CategoryPageProps {
  params: Promise<{ category: string }>
}

export default async function LegacyCategoryPage({
  params,
}: CategoryPageProps) {
  const { category } = await params
  redirect(`/shop?category=${encodeURIComponent(category.toLowerCase())}`)
}
