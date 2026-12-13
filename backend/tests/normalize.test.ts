import { describe, expect, it } from 'vitest';
import {
  normalizeRating, parsePrice, parsePriceUnit, parseReviews, normalizeListing,
} from '../src/importer/normalize';

describe('нормализация', () => {
  it('цена', () => {
    expect(parsePrice('от 1 500 ₽')).toBe(1500);
    expect(parsePrice('договорная')).toBeNull();
    expect(parsePrice(null)).toBeNull();
  });

  it('единицы цены', () => {
    expect(parsePriceUnit('900 ₽ за час')).toBe('hour');
    expect(parsePriceUnit('120 ₽ за м²')).toBe('m2');
    expect(parsePriceUnit('1500 ₽ за услугу')).toBe('service');
  });

  it('рейтинг к шкале 0–5 с одним знаком', () => {
    expect(normalizeRating('9.6', 10)).toBe(4.8);
    expect(normalizeRating('4,85', 5)).toBe(4.9);
    expect(normalizeRating(null)).toBeNull();
  });

  it('отзывы: отсутствие = null, не 0', () => {
    expect(parseReviews('37 отзывов')).toBe(37);
    expect(parseReviews(null)).toBeNull();
  });

  it('цена и единица связаны', () => {
    const r = normalizeListing({
      source: 'avito', externalId: '1', url: 'https://example.com/1',
      title: 'Тест', category: 'plumbing', city: 'moscow',
      priceText: 'договорная', priceUnitText: 'за час',
    });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.listing.price).toBeNull();
      expect(r.listing.priceUnit).toBeNull();
    }
  });

  it('http-ссылка отклоняется', () => {
    const r = normalizeListing({
      source: 'avito', externalId: '1', url: 'http://example.com/1',
      title: 'Тест', category: 'plumbing', city: 'moscow',
    });
    expect(r.ok).toBe(false);
  });
});