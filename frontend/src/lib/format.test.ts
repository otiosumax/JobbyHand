import { describe, expect, it } from 'vitest'
import { decimal, formatDate, plural, reviewsWord, rub } from './format'

describe('format', () => {
  it('ставит неразрывный пробел перед рублём и разделяет тысячи', () => {
    expect(rub(1500)).toBe('1\u00A0500\u00A0₽')
    expect(rub(0)).toBe('0\u00A0₽')
  })

  it('пишет рейтинг с запятой', () => {
    expect(decimal(4.8)).toBe('4,8')
    expect(decimal(5)).toBe('5,0')
  })

  it('склоняет отзывы', () => {
    expect(reviewsWord(1)).toBe('отзыв')
    expect(reviewsWord(3)).toBe('отзыва')
    expect(reviewsWord(12)).toBe('отзывов')
    expect(reviewsWord(21)).toBe('отзыв')
    expect(reviewsWord(111)).toBe('отзывов')
  })

  it('склоняет дни', () => {
    expect(plural(2, ['день', 'дня', 'дней'])).toBe('дня')
    expect(plural(5, ['день', 'дня', 'дней'])).toBe('дней')
  })

  it('печатает дату по-русски', () => {
    expect(formatDate('2026-12-11T09:40:00Z')).toContain('декабря')
  })
})
