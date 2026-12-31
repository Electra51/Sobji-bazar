export interface Category {
  id: string
  name: string
  nameBn?: string | null
  descriptionBn?: string | null
  slug: string
  description?: string | null
  image?: string | null
  icon?: string | null
  parentId?: string | null
  sortOrder: number
  isActive: boolean
  quantity?: number
  children?: Category[]
}

export interface SellerSummary {
  id: string
  name: string
  slug?: string | null
  logo?: string | null
}

export type ProductUnit = 'KG' | 'GRAM' | 'PIECE' | 'PACK' | 'LITRE' | 'ML'

export interface ProductVariant {
  id: string
  label?: string | null
  unit: ProductUnit
  price: number
  originalPrice?: number
  effectivePrice?: number
  discountAmount?: number
  discountPercent?: number
  mrp?: number | null
  stock: number
  sku?: string | null
  isDefault: boolean
  isActive: boolean
}

export type DiscountType = 'PERCENTAGE' | 'FIXED'
export type OfferStatus = 'PENDING' | 'APPROVED' | 'REJECTED'

export interface WeeklyDiscountInfo {
  id: string
  discountType: DiscountType
  discountValue: number
  startAt: string
  endAt: string
  discountPercent: number
}

export interface WeeklyDiscountOffer {
  id: string
  discountType: DiscountType
  discountValue: number
  startAt: string
  endAt: string
  createdAt: string
  discountPercent: number
  product: Product
}

export interface WeeklyDiscountCurrent {
  activeCount: number
  maxDiscountPercent: number
  endsAt: string | null
}

export interface WeeklyDiscountRecord {
  id: string
  productId: string
  sellerId?: string | null
  discountType: DiscountType
  discountValue: number
  startAt: string
  endAt: string
  status: OfferStatus
  isActive: boolean
  rejectionReason?: string | null
  reviewedAt?: string | null
  createdAt: string
  updatedAt?: string
  product: {
    id: string
    name: string
    slug: string
    status?: string
    image: string | null
    minPrice: number | null
    maxPrice: number | null
  }
  seller?: { id: string; name: string; slug?: string | null } | null
  requestedBy?: { id: string; name: string; email: string } | null
  reviewedBy?: { id: string; name: string; email: string } | null
}

export interface ProductImage {
  id: string
  url: string
  isPrimary: boolean
  sortOrder: number
}

export interface Product {
  id: string
  name: string
  nameBn?: string | null
  descriptionBn?: string | null
  slug: string
  description?: string | null
  specifications?: string | null
  benefits?: string | null
  instructions?: string | null
  details?: string | null
  brand?: string | null
  lowStockThreshold?: number
  storageType?: 'AMBIENT' | 'CHILLED' | 'FROZEN' | null
  storageTemperature?: string | null
  expiryDate?: string | null
  cutType?: string | null
  sourceFarm?: string | null
  packingDate?: string | null
  shelfLife?: string | null
  dietaryType?: 'VEG' | 'NON_VEG' | 'EGG' | null
  isHalal?: boolean
  ingredients?: string | null
  allergenInfo?: string | null
  nutritionInfo?: string | null
  volume?: string | null
  sugarContent?: string | null
  fragrance?: string | null
  safetyWarning?: string | null
  returnPolicy?: string | null
  status: string
  rejectionReason?: string | null
  reviewedAt?: string | null
  isActive: boolean
  isFeatured?: boolean
  isHiddenByAdmin?: boolean
  category: {
    id: string
    name: string
    nameBn?: string | null
    slug: string
  }
  seller: SellerSummary
  variants: ProductVariant[]
  images: ProductImage[]
  minPrice: number | null
  maxPrice: number | null
  originalMinPrice?: number | null
  originalMaxPrice?: number | null
  primaryImage: string | null
  weeklyDiscount?: WeeklyDiscountInfo | null
  averageRating?: number | null
  reviewCount?: number
  soldCount?: number
  interestCount?: number
  trendScore?: number
  createdAt: string
}

export interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface Paginated<T> {
  items: T[]
  meta: PaginationMeta
}

export type UserRole = 'CUSTOMER' | 'SELLER' | 'ADMIN'

export interface AuthCustomer {
  id: string
  name: string
  email: string
}

export interface AuthSeller {
  id: string
  name: string
  email: string
  slug?: string | null
  logo?: string | null
}

export interface AuthUser {
  id: string
  name: string
  email: string
  emailVerified: boolean
  image?: string | null
  role: UserRole
  isSellerApplicant?: boolean
  status?: 'ACTIVE' | 'SUSPENDED'
  createdAt?: string
  customer?: AuthCustomer | null
  seller?: AuthSeller | null
  sellerApplications?: Array<{
    id: string
    status: 'PENDING' | 'APPROVED' | 'REJECTED'
  }>
}

export interface AuthResult {
  user: AuthUser
  token?: string | null
  accessToken?: string
  refreshToken?: string
  customer?: AuthCustomer
}

export type ApplicationStatus = 'PENDING' | 'APPROVED' | 'REJECTED'

export interface SellerApplication {
  id: string
  storeName: string
  description?: string | null
  logo?: string | null
  storeCategoryId?: string | null
  storeCategory?: {
    id: string
    name: string
    slug: string
  } | null
  contactNumber: string
  address: string
  registrationNumber?: string | null
  nidNumber?: string | null
  status: ApplicationStatus
  adminNote?: string | null
  reviewedAt?: string | null
  createdAt: string
  updatedAt?: string
  user?: {
    id: string
    name: string
    email: string
    role: UserRole
    status: string
    emailVerified: boolean
  }
}

export interface SellerProfile {
  id: string
  name: string
  slug?: string | null
  email: string
  description?: string | null
  contactNumber?: string | null
  profilePhoto?: string | null
  logo?: string | null
  banner?: string | null
  address?: string | null
  isActive: boolean
  vacationMode: boolean
  minOrderAmount: number
  commissionRate: number
  averageRating?: number | null
  createdAt: string
  updatedAt?: string
  user?: {
    id: string
    name: string
    email: string
    role: UserRole
    status: string
  } | null
}

export interface AdminUser {
  id: string
  name: string
  email: string
  role: UserRole
  status: 'ACTIVE' | 'SUSPENDED'
  emailVerified: boolean
  createdAt: string
}

export interface AdminDashboard {
  counts: {
    users: number
    customers: number
    sellers: number
    pendingSellerApplications: number
    pendingProducts: number
    hiddenProducts: number
    approvedProducts: number
    rejectedProducts: number
    categories: number
  }
  recentPendingProducts: Array<{
    id: string
    name: string
    createdAt: string
    seller: { id: string; name: string }
  }>
  recentHiddenProducts: Array<{
    id: string
    name: string
    createdAt: string
    updatedAt: string
    seller: { id: string; name: string }
  }>
  recentSellerApplications: Array<{
    id: string
    storeName: string
    createdAt: string
    user: { id: string; name: string; email: string }
  }>
}

export interface Review {
  id: string
  rating: number
  comment?: string | null
  sellerReply?: string | null
  repliedAt?: string | null
  isVisible: boolean
  createdAt: string
  customer: {
    id: string
    name: string
    profilePhoto?: string | null
  }
  product: {
    id: string
    name: string
    slug: string
  }
}

export interface ProductReviewsResult {
  items: Review[]
  meta: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
  stats: {
    averageRating: number
    totalReviews: number
    distribution: Array<{ rating: number; count: number }>
  }
}

export interface SellerOrderOrderInfo {
  id: string
  orderNumber: string
  status: OrderStatus
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  shippingFullName: string
  shippingPhone: string
  shippingAddressLine1: string
  shippingAddressLine2?: string | null
  shippingCity: string
  shippingState?: string | null
  shippingPostalCode?: string | null
  shippingCountry: string
  placedAt: string
  customer: {
    userId?: string | null
    email: string
    name: string
  }
}

export type SettlementStatus = 'PENDING' | 'ELIGIBLE' | 'PAID'

export interface SellerPayout {
  id: string
  amount: number
  method: string
  reference?: string | null
  note?: string | null
  paidAt: string
  orderCount: number
}

export interface SellerOrderView {
  id: string
  status: SellerOrderStatus
  subtotal: number
  commissionRate: number
  commissionAmount: number
  sellerEarning: number
  paymentStatus?: PaymentStatus
  paymentCollectedAt?: string | null
  settlementStatus?: SettlementStatus
  payoutId?: string | null
  payout?: {
    id: string
    amount: number
    method: string
    reference?: string | null
    paidAt: string
  } | null
  createdAt: string
  updatedAt: string
  order: SellerOrderOrderInfo
  items: OrderItem[]
}

export interface SellerEarningsResponse {
  seller: {
    id: string
    name: string
    commissionRate: number
  }
  summary: {
    deliveredOrders: number
    unitsSold: number
    grossSales: number
    commissionTotal: number
    netEarnings: number
    pendingPayout: number
    pendingPackages: number
    paidOut: number
    paidPackages: number
    inProgressOrders: number
    cancelledOrders: number
  }
  topProducts: Array<{
    productId?: string | null
    name: string
    slug?: string | null
    image?: string | null
    unitsSold: number
    grossSales: number
  }>
  payouts: SellerPayout[]
}

export interface AdminPayoutSeller {
  id: string
  name: string
  email: string
  commissionRate: number
  isActive: boolean
  eligibleOrders: number
  eligibleAmount: number
  eligibleGross: number
  eligibleCommission: number
  paidAmount: number
  payoutCount: number
}

export interface AdminPayoutOverview {
  sellers: AdminPayoutSeller[]
  totals: {
    eligibleAmount: number
    paidAmount: number
  }
  recentPayouts: Array<
    SellerPayout & {
      seller: { id: string; name: string; email: string }
    }
  >
}

export interface CartVariant {
  id: string
  label?: string | null
  unit: ProductUnit
  price: number
  effectivePrice?: number
  discountAmount?: number
  mrp?: number | null
  isActive: boolean
}

export interface CartProduct {
  id: string
  name: string
  nameBn?: string | null
  slug: string
  image: string | null
}

export interface CartSeller {
  id: string
  name: string
  slug?: string | null
  logo?: string | null
  minOrderAmount: number
}

export interface CartItem {
  id: string
  quantity: number
  unitPrice: number
  originalUnitPrice?: number
  discountAmount?: number
  lineTotal: number
  stock: number
  available: boolean
  weeklyDiscount?: {
    id: string
    discountType: DiscountType
    discountValue: number
    startAt: string
    endAt: string
  } | null
  variant: CartVariant
  product: CartProduct
  seller: CartSeller
}

export interface CartGroup {
  seller: CartSeller
  items: CartItem[]
  subtotal: number
}

export interface CartSummary {
  itemCount: number
  lineCount: number
  subtotal: number
  discountTotal?: number
  deliveryFee: number
  total: number
}

export interface Cart {
  id: string
  items: CartItem[]
  groups: CartGroup[]
  summary: CartSummary
}

export interface Address {
  id: string
  label?: string | null
  fullName: string
  phone: string
  addressLine1: string
  addressLine2?: string | null
  city: string
  state?: string | null
  postalCode?: string | null
  country: string
  isDefault: boolean
  isDeleted?: boolean
  createdAt?: string
  updatedAt?: string
}

export interface AddressInput {
  label?: string
  fullName: string
  phone: string
  addressLine1: string
  addressLine2?: string
  city: string
  state?: string
  postalCode?: string
  country?: string
  isDefault?: boolean
}

export interface DeliverySlot {
  id: string
  label: string
  startTime: string
  endTime: string
  capacity: number
  isActive: boolean
  sortOrder: number
  booked: number | null
  remaining: number | null
  createdAt?: string
  updatedAt?: string
}

export type OrderStatus =
  | 'PLACED'
  | 'CONFIRMED'
  | 'PACKING'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'COMPLETED'
  | 'CANCELLED'

export type SellerOrderStatus =
  | 'PLACED'
  | 'CONFIRMED'
  | 'PACKING'
  | 'READY'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED'

export type PaymentMethod = 'COD' | 'ONLINE'
export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED'

export interface OrderItemReview {
  id: string
  rating: number
  comment?: string | null
  createdAt: string
  updatedAt?: string
  isVisible?: boolean
}

export interface OrderItem {
  id: string
  variantId?: string | null
  productId?: string | null
  productName: string
  productNameBn?: string | null
  variantLabel?: string | null
  unit: ProductUnit
  unitPrice: number
  originalPrice?: number | null
  discountAmount?: number
  quantity: number
  totalPrice: number
  productImage?: string | null
  productSlug?: string | null
  review?: OrderItemReview | null
}

export interface SellerOrder {
  id: string
  status: SellerOrderStatus
  subtotal: number
  commissionRate?: number
  commissionAmount?: number
  sellerEarning?: number
  paymentStatus?: PaymentStatus
  paymentCollectedAt?: string | null
  settlementStatus?: SettlementStatus
  payoutId?: string | null
  payout?: {
    id: string
    amount: number
    method: string
    reference?: string | null
    paidAt: string
  } | null
  createdAt?: string
  updatedAt?: string
  seller: SellerSummary
  items: OrderItem[]
}

export interface OrderDeliverySlot {
  id: string
  label: string
  startTime: string
  endTime: string
}

export interface Order {
  id: string
  orderNumber: string
  status: OrderStatus
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  subtotal: number
  deliveryFee: number
  discount?: number
  total: number
  note?: string | null
  shippingFullName: string
  shippingPhone: string
  shippingAddressLine1: string
  shippingAddressLine2?: string | null
  shippingCity: string
  shippingState?: string | null
  shippingPostalCode?: string | null
  shippingCountry: string
  deliveryDate?: string | null
  deliverySlot?: OrderDeliverySlot | null
  placedAt: string
  cancelledAt?: string | null
  deliveredAt?: string | null
  sellerOrders: SellerOrder[]
  customer?: {
    id: string
    name: string
    email: string
  }
}

export type BannerType = 'HERO_SLIDE' | 'PROMO_CARD'
export type BannerTheme = 'dark' | 'light' | 'blue' | 'pink' | 'green'

export interface Banner {
  id: string
  type: BannerType
  theme: BannerTheme
  badge?: string | null
  badgeBn?: string | null
  title: string
  titleBn?: string | null
  subtitle?: string | null
  subtitleBn?: string | null
  description?: string | null
  descriptionBn?: string | null
  image: string
  images?: string[]
  href: string
  ctaLabel: string
  ctaLabelBn?: string | null
  priceLabel?: string | null
  price?: number | null
  discountText?: string | null
  discountTextBn?: string | null
  sortOrder: number
  isActive: boolean
  createdAt?: string
  updatedAt?: string
}

export interface PublicBanners {
  heroSlides: Banner[]
  promoCards: Banner[]
}
