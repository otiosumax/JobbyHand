export type Source = 'avito' | 'profi' | 'yandex'

export type PriceUnit = 'service' | 'hour' | 'm2'

export type Sort = 'rating_desc' | 'reviews_desc' | 'price_asc' | 'price_desc'

export type Category = {
  id: string
  name: string
}

export type CategoryList = {
  items: Category[]
}

export type ListingSummary = {
  id: number
  title: string
  specialistName: string
  categoryId: string
  categoryName: string
  city: string
  price: number | null
  priceUnit: PriceUnit | null
  rating: number | null
  reviewsCount: number | null
  source: Source
}

export type ListingDetail = ListingSummary & {
  description: string | null
  updatedAt: string
}

export type ListingPage = {
  items: ListingSummary[]
  page: number
  limit: number
  total: number
  generatedAt: string
}

export type ApiErrorCode = 'invalid_parameter' | 'not_found' | 'gone' | 'internal_error'

export type ApiErrorBody = {
  error: {
    code: ApiErrorCode
    message: string
    field?: string
  }
}
