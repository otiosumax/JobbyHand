import type { NormalizedListing, NormalizeResult, RawListing } from './types';

function truncate(value: string, max: number): string {
  return value.length <= max ? value : value.slice(0, max);
}

export function parsePrice(text?: string | null): number | null {
  if (!text) return null;
  const cleaned = text.replace(/\s/g, '').replace(',', '.');
  const match = cleaned.match(/\d+(\.\d+)?/);
  if (!match) return null;                      // «договорная»
  const value = Number(match[0]);
  return Number.isFinite(value) ? Math.round(value) : null;
}

export function parsePriceUnit(text?: string | null): 'service' | 'hour' | 'm2' | null {
  if (!text) return null;
  const t = text.toLowerCase();
  if (/час|\/ч\b/.test(t)) return 'hour';
  if (/м2|м²|кв\.?\s?м/.test(t)) return 'm2';
  if (/услуг|работ|заказ|объект|выезд/.test(t)) return 'service';
  return null;
}

// Приводим к шкале 0–5 с ОДНИМ знаком — требование контракта.
export function normalizeRating(text?: string | null, scale = 5): number | null {
  if (!text) return null;
  const match = text.replace(',', '.').match(/\d+(\.\d+)?/);
  if (!match) return null;
  const value = Number(match[0]);
  if (!Number.isFinite(value) || scale <= 0) return null;
  const scaled = Math.min(5, Math.max(0, (value / scale) * 5));
  return Math.round(scaled * 10) / 10;
}

export function parseReviews(text?: string | null): number | null {
  if (!text) return null;
  const match = text.replace(/\s/g, '').match(/\d+/);
  return match ? Number(match[0]) : null;
}

export function normalizeListing(raw: RawListing): NormalizeResult {
  const warnings: string[] = [];

  if (!raw.url.startsWith('https://')) {
    return { ok: false, reason: `non-https url: ${raw.url}` };
  }
  if (!raw.title?.trim()) {
    return { ok: false, reason: 'empty title' };
  }

  const price = parsePrice(raw.priceText);
  let priceUnit = parsePriceUnit(raw.priceUnitText ?? raw.priceText);

  // Контракт: цена и единица либо обе есть, либо обе null.
  if (price === null) {
    priceUnit = null;
  } else if (priceUnit === null) {
    priceUnit = 'service';
    warnings.push(`price unit not recognized, defaulted to "service" (${raw.externalId})`);
  }

  let specialistName = raw.specialistName?.trim() || null;
  if (!specialistName) {
    specialistName = 'Специалист';
    warnings.push(`specialist name missing, fallback used (${raw.externalId})`);
  }

  const rating = normalizeRating(raw.ratingText, raw.ratingScale ?? 5);
  const reviewsCount = parseReviews(raw.reviewsText);

  const listing: NormalizedListing = {
    source: raw.source,
    externalId: raw.externalId,
    sourceUrl: raw.url,
    categoryId: raw.category,
    citySlug: raw.city,
    title: truncate(raw.title.trim(), 200),
    specialistName: truncate(specialistName, 120),
    description: raw.description ? truncate(raw.description.trim(), 4000) : null,
    price,
    priceUnit,
    rating: rating === null ? null : rating.toFixed(1),
    reviewsCount,
    raw: raw as unknown as Record<string, unknown>,
  };

  return { ok: true, listing, warnings };
}