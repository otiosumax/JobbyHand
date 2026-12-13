import { apiGet, type ApiQuery } from './client'
import type {
  CategoryList,
  ListingDetail,
  ListingPage,
  PriceUnit,
  Sort,
} from './types'

export const CATALOG_PAGE_SIZE = 20

export type ListingsQuery = {
  category?: string
  city?: string
  price_min?: number
  price_max?: number
  price_unit?: PriceUnit
  rating_min?: number
  sort?: Sort
  page?: number
  limit?: number
}

export function fetchCategories(signal?: AbortSignal) {
  return apiGet<CategoryList>('/categories', { signal })
}

export function fetchListings(query: ListingsQuery, signal?: AbortSignal) {
  return apiGet<ListingPage>('/listings', { query: query as ApiQuery, signal })
}

export function fetchListing(id: number, signal?: AbortSignal) {
  return apiGet<ListingDetail>(`/listings/${id}`, { signal })
}
