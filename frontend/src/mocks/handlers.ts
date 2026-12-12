import { delay, http, HttpResponse } from 'msw'
import type { ApiErrorCode, ListingSummary, PriceUnit, Sort } from '../api/types'
import { CATEGORIES, LISTINGS, type FixtureListing } from './fixtures'

const SORTS: Sort[] = ['rating_desc', 'reviews_desc', 'price_asc', 'price_desc']
const UNITS: PriceUnit[] = ['service', 'hour', 'm2']

function fail(status: number, code: ApiErrorCode, message: string, field?: string) {
  return HttpResponse.json(
    { error: { code, message, ...(field ? { field } : {}) } },
    { status },
  )
}

function parseNumber(value: string | null): number | null {
  if (value === null || value === '') return null
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : Number.NaN
}

function order(a: number | null, b: number | null, direction: 1 | -1) {
  if (a === null && b === null) return 0
  if (a === null) return 1
  if (b === null) return -1
  return (a - b) * direction
}

function sortRows(rows: FixtureListing[], sort: Sort): FixtureListing[] {
  return [...rows].sort((a, b) => {
    if (sort === 'reviews_desc') {
      return (
        order(b.reviewsCount, a.reviewsCount, -1) ||
        order(b.rating, a.rating, -1) ||
        a.id - b.id
      )
    }
    if (sort === 'price_asc') {
      return order(a.price, b.price, 1) || order(b.rating, a.rating, -1) || a.id - b.id
    }
    if (sort === 'price_desc') {
      return order(a.price, b.price, -1) || order(b.rating, a.rating, -1) || a.id - b.id
    }
    return (
      order(a.rating, b.rating, -1) ||
      order(a.reviewsCount, b.reviewsCount, -1) ||
      order(a.price, b.price, 1) ||
      a.id - b.id
    )
  })
}

function toSummary(listing: FixtureListing): ListingSummary {
  return {
    id: listing.id,
    title: listing.title,
    specialistName: listing.specialistName,
    categoryId: listing.categoryId,
    categoryName: listing.categoryName,
    city: listing.city,
    price: listing.price,
    priceUnit: listing.priceUnit,
    rating: listing.rating,
    reviewsCount: listing.reviewsCount,
    source: listing.source,
  }
}

export const handlers = [
  http.get('*/api/categories', async () => {
    await delay(150)
    return HttpResponse.json({ items: CATEGORIES })
  }),

  http.get('*/api/listings', async ({ request }) => {
    await delay(320)
    const params = new URL(request.url).searchParams

    const category = params.get('category')
    if (category && !CATEGORIES.some((item) => item.id === category)) {
      return fail(400, 'invalid_parameter', 'unknown category', 'category')
    }

    const priceMin = parseNumber(params.get('price_min'))
    const priceMax = parseNumber(params.get('price_max'))
    const ratingMin = parseNumber(params.get('rating_min'))
    const page = parseNumber(params.get('page')) ?? 1
    const limit = parseNumber(params.get('limit')) ?? 20
    const sortParam = params.get('sort') ?? 'rating_desc'
    const unitParam = params.get('price_unit')

    if (priceMin !== null && Number.isNaN(priceMin)) {
      return fail(400, 'invalid_parameter', 'price_min must be a number', 'price_min')
    }
    if (priceMax !== null && Number.isNaN(priceMax)) {
      return fail(400, 'invalid_parameter', 'price_max must be a number', 'price_max')
    }
    if (ratingMin !== null && (Number.isNaN(ratingMin) || ratingMin < 0 || ratingMin > 5)) {
      return fail(400, 'invalid_parameter', 'rating_min must be between 0 and 5', 'rating_min')
    }
    if (priceMin !== null && priceMax !== null && priceMin > priceMax) {
      return fail(400, 'invalid_parameter', 'price_min must be <= price_max', 'price_min')
    }
    if (!Number.isInteger(page) || page < 1) {
      return fail(400, 'invalid_parameter', 'page must be a positive integer', 'page')
    }
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      return fail(400, 'invalid_parameter', 'limit must be between 1 and 100', 'limit')
    }
    if (!SORTS.includes(sortParam as Sort)) {
      return fail(400, 'invalid_parameter', 'unknown sort', 'sort')
    }
    if (unitParam !== null && !UNITS.includes(unitParam as PriceUnit)) {
      return fail(400, 'invalid_parameter', 'unknown price_unit', 'price_unit')
    }

    const city = params.get('city')
    if (city && city !== 'moscow') {
      return HttpResponse.json({
        items: [],
        page,
        limit,
        total: 0,
        generatedAt: new Date().toISOString(),
      })
    }

    let rows = LISTINGS.filter((item) => item.active)
    if (category) rows = rows.filter((item) => item.categoryId === category)
    if (unitParam) rows = rows.filter((item) => item.priceUnit === unitParam)
    if (priceMin !== null) rows = rows.filter((item) => item.price !== null && item.price >= priceMin)
    if (priceMax !== null) rows = rows.filter((item) => item.price !== null && item.price <= priceMax)
    if (ratingMin !== null) rows = rows.filter((item) => item.rating !== null && item.rating >= ratingMin)

    const sorted = sortRows(rows, sortParam as Sort)
    const total = sorted.length
    const start = (page - 1) * limit
    const items = sorted.slice(start, start + limit).map(toSummary)

    return HttpResponse.json({
      items,
      page,
      limit,
      total,
      generatedAt: new Date().toISOString(),
    })
  }),

  http.get('*/api/listings/:id', async ({ params }) => {
    await delay(220)
    const id = Number(params.id)
    if (!Number.isInteger(id)) {
      return fail(404, 'not_found', 'listing not found')
    }
    const listing = LISTINGS.find((item) => item.id === id)
    if (!listing) {
      return fail(404, 'not_found', 'listing not found')
    }
    if (!listing.active) {
      return fail(410, 'gone', 'listing is no longer available')
    }
    const { active: _active, ...detail } = listing
    return HttpResponse.json(detail)
  }),
]
