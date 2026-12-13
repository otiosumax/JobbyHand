import { keepPreviousData, queryOptions, useQuery } from '@tanstack/react-query'
import {
  fetchCategories,
  fetchListing,
  fetchListings,
  type ListingsQuery,
} from '../../api/listings'

export const categoriesQuery = () =>
  queryOptions({
    queryKey: ['categories'] as const,
    queryFn: ({ signal }) => fetchCategories(signal),
    staleTime: 30 * 60_000,
  })

export const listingsQuery = (query: ListingsQuery) =>
  queryOptions({
    queryKey: ['listings', query] as const,
    queryFn: ({ signal }) => fetchListings(query, signal),
    staleTime: 5 * 60_000,
    placeholderData: keepPreviousData,
  })

export const listingQuery = (id: number) =>
  queryOptions({
    queryKey: ['listing', id] as const,
    queryFn: ({ signal }) => fetchListing(id, signal),
    staleTime: 60_000,
    enabled: Number.isInteger(id) && id > 0,
  })

export function useCategories() {
  return useQuery(categoriesQuery())
}

export function useListings(query: ListingsQuery) {
  return useQuery(listingsQuery(query))
}

export function useListing(id: number) {
  return useQuery(listingQuery(id))
}
