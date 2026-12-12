import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { ApiError } from './client'
import { fetchCategories, fetchListing, fetchListings } from './listings'
import { server } from '../test/server'

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

describe('api', () => {
  it('отдаёт справочник категорий', async () => {
    const data = await fetchCategories()
    expect(data.items.length).toBeGreaterThan(0)
    expect(data.items[0]).toHaveProperty('id')
  })

  it('фильтрует и пагинирует каталог', async () => {
    const data = await fetchListings({ category: 'plumbing', limit: 20, page: 1 })
    expect(data.page).toBe(1)
    expect(data.total).toBeGreaterThan(0)
    expect(data.items.every((item) => item.categoryId === 'plumbing')).toBe(true)
  })

  it('сортирует по цене с null в конце', async () => {
    const data = await fetchListings({ sort: 'price_asc', limit: 100 })
    const prices = data.items.map((item) => item.price)
    const firstNull = prices.indexOf(null)
    if (firstNull !== -1) {
      expect(prices.slice(firstNull).every((price) => price === null)).toBe(true)
    }
  })

  it('различает 404 и 410', async () => {
    await expect(fetchListing(9999)).rejects.toMatchObject({ status: 404 })
    await expect(fetchListing(23)).rejects.toMatchObject({ status: 410 })
  })

  it('отдаёт ApiError с кодом', async () => {
    try {
      await fetchListing(9999)
      throw new Error('должно было упасть')
    } catch (error) {
      expect(error).toBeInstanceOf(ApiError)
      if (error instanceof ApiError) {
        expect(error.code).toBe('not_found')
      }
    }
  })
})
