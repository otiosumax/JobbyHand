import { CATALOG_PAGE_SIZE } from '../../api/listings'
import type { Sort } from '../../api/types'
import { decimal, rub } from '../../lib/format'

export const DEFAULT_SORT: Sort = 'rating_desc'
export const PAGE_SIZE = CATALOG_PAGE_SIZE

export const SORT_VALUES: readonly Sort[] = [
  'rating_desc',
  'reviews_desc',
  'price_asc',
  'price_desc',
]

export const SORT_OPTIONS: ReadonlyArray<{ value: Sort; label: string }> = [
  { value: 'rating_desc', label: 'с высоким рейтингом' },
  { value: 'reviews_desc', label: 'с отзывами' },
  { value: 'price_asc', label: 'дешёвые' },
  { value: 'price_desc', label: 'дорогие' },
]

export const RATING_PRESETS: readonly number[] = [4, 4.5]

export type CatalogFilters = {
  price_min: number | null
  price_max: number | null
  rating_min: number | null
  sort: Sort
  page: number
}

export const DEFAULT_FILTERS: CatalogFilters = {
  price_min: null,
  price_max: null,
  rating_min: null,
  sort: DEFAULT_SORT,
  page: 1,
}

const MAX_PRICE = 999_999_999

function digitsOnly(value: string): string {
  return value.replace(/[\s\u00A0\u202F]/g, '')
}

function parsePrice(value: string | null): number | null {
  if (value === null) return null
  const normalized = digitsOnly(value)
  if (!/^\d+$/.test(normalized)) return null
  const parsed = Number(normalized)
  if (!Number.isSafeInteger(parsed) || parsed < 0) return null
  return Math.min(parsed, MAX_PRICE)
}

function parseRating(value: string | null): number | null {
  if (value === null) return null
  const normalized = digitsOnly(value).replace(',', '.')
  if (normalized === '' || !/^\d+(\.\d+)?$/.test(normalized)) return null
  const parsed = Number(normalized)
  if (!Number.isFinite(parsed) || parsed <= 0) return null
  const clamped = Math.min(parsed, 5)
  return Math.round(clamped * 10) / 10
}

function parsePage(value: string | null): number {
  if (value === null) return 1
  const normalized = digitsOnly(value)
  if (!/^\d+$/.test(normalized)) return 1
  const parsed = Number(normalized)
  if (!Number.isSafeInteger(parsed) || parsed < 1) return 1
  return parsed
}

export function isSort(value: string | null): value is Sort {
  return value !== null && (SORT_VALUES as readonly string[]).includes(value)
}

export function parseFilters(params: URLSearchParams): CatalogFilters {
  const rawMin = parsePrice(params.get('price_min'))
  const priceMin = rawMin === 0 ? null : rawMin
  let priceMax = parsePrice(params.get('price_max'))

  // Противоречивую пару из внешней ссылки сводим к нижней границе: она
  // сохраняет намерение, а верхняя граница ниже нижней невозможна.
  if (priceMin !== null && priceMax !== null && priceMin > priceMax) {
    priceMax = null
  }

  const sortValue = params.get('sort')

  return {
    price_min: priceMin,
    price_max: priceMax,
    rating_min: parseRating(params.get('rating_min')),
    sort: isSort(sortValue) ? sortValue : DEFAULT_SORT,
    page: parsePage(params.get('page')),
  }
}

export function serializeFilters(filters: CatalogFilters): URLSearchParams {
  const params = new URLSearchParams()

  if (filters.price_min !== null) params.set('price_min', String(filters.price_min))
  if (filters.price_max !== null) params.set('price_max', String(filters.price_max))
  if (filters.rating_min !== null) params.set('rating_min', String(filters.rating_min))
  if (filters.sort !== DEFAULT_SORT) params.set('sort', filters.sort)
  if (filters.page > 1) params.set('page', String(filters.page))

  return params
}

export function hasFilters(filters: CatalogFilters): boolean {
  return (
    filters.price_min !== null || filters.price_max !== null || filters.rating_min !== null
  )
}

export function countActiveFilters(filters: CatalogFilters): number {
  const price = filters.price_min !== null || filters.price_max !== null
  return (price ? 1 : 0) + (filters.rating_min !== null ? 1 : 0)
}

export function describeFilters(filters: CatalogFilters): string[] {
  const parts: string[] = []

  if (filters.price_min !== null && filters.price_max !== null) {
    parts.push(`цена от ${rub(filters.price_min)} до ${rub(filters.price_max)}`)
  } else if (filters.price_min !== null) {
    parts.push(`цена от ${rub(filters.price_min)}`)
  } else if (filters.price_max !== null) {
    parts.push(`цена до ${rub(filters.price_max)}`)
  }

  if (filters.rating_min !== null) {
    parts.push(`рейтинг от ${formatRating(filters.rating_min)}`)
  }

  return parts
}

export function formatRating(value: number): string {
  return Number.isInteger(value) ? String(value) : decimal(value)
}

export function catalogUrl(categoryId: string | null, filters: CatalogFilters): string {
  const search = serializeFilters(filters).toString()
  const path = categoryId === null ? '/' : `/category/${categoryId}`
  return search === '' ? path : `${path}?${search}`
}
