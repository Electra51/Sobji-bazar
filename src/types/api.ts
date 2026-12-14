export interface Category {
  id: string
  name: string
  slug: string
  description?: string | null
  image?: string | null
  icon?: string | null
  parentId?: string | null
  sortOrder: number
  isActive: boolean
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
  mrp?: number | null
  stock: number
  sku?: string | null
  isDefault: boolean
  isActive: boolean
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
  slug: string
  description?: string | null
  status: string
  isActive: boolean
  category: {
    id: string
    name: string
    slug: string
  }
  seller: SellerSummary
  variants: ProductVariant[]
  images: ProductImage[]
  minPrice: number | null
  maxPrice: number | null
  primaryImage: string | null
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
  status?: 'ACTIVE' | 'SUSPENDED'
  createdAt?: string
  customer?: AuthCustomer | null
  seller?: AuthSeller | null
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
  contactNumber: string
  address: string
  registrationNumber?: string | null
  nidNumber?: string | null
  status: ApplicationStatus
  adminNote?: string | null
  reviewedAt?: string | null
  createdAt: string
  updatedAt?: string
}
