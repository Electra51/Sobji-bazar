import type { Metadata } from 'next'

import WishlistContent from '@/components/wishlist/WishlistContent'

export const metadata: Metadata = {
  title: 'My Wishlist',
  description: 'Products you saved for later at Sobji Bazar.',
}

export default function WishlistPage() {
  return <WishlistContent />
}
