export type RawListing = {
  source: 'avito' | 'profi' | 'yandex';
  externalId: string;
  url: string;
  title: string;
  specialistName?: string | null;
  description?: string | null;
  category: string;      // slug нашей категории
  city: string;          // slug города
  priceText?: string | null;
  priceUnitText?: string | null;
  ratingText?: string | null;
  ratingScale?: number;  // 5 или 10
  reviewsText?: string | null;
};

export type NormalizedListing = {
  source: 'avito' | 'profi' | 'yandex';
  externalId: string;
  sourceUrl: string;
  categoryId: string;
  citySlug: string;
  title: string;
  specialistName: string;
  description: string | null;
  price: number | null;
  priceUnit: 'service' | 'hour' | 'm2' | null;
  rating: string | null;      // numeric пишем строкой
  reviewsCount: number | null;
  raw: Record<string, unknown>;
};

export type NormalizeResult =
  | { ok: true; listing: NormalizedListing; warnings: string[] }
  | { ok: false; reason: string };