import { z } from 'zod';

export const SLUG_PATTERN = /^[a-z][a-z0-9-]{1,31}$/;
export const SORT_VALUES = ['rating_desc', 'reviews_desc', 'price_asc', 'price_desc'] as const;
export const PRICE_UNITS = ['service', 'hour', 'm2'] as const;
export const DEFAULT_CITY = 'moscow';

const slug = (field: string) =>
  z.string().regex(SLUG_PATTERN, `${field} must be a lowercase slug`);

export const listingsQuerySchema = z
  .object({
    category: slug('category').optional(),
    city: slug('city').default(DEFAULT_CITY),

    price_min: z.coerce.number()
      .min(0, 'price_min must be >= 0')
      .refine(Number.isInteger, 'price_min must be an integer')
      .optional(),

    price_max: z.coerce.number()
      .min(0, 'price_max must be >= 0')
      .refine(Number.isInteger, 'price_max must be an integer')
      .optional(),

    price_unit: z.enum(PRICE_UNITS).optional(),

    rating_min: z.coerce.number()
      .min(0, 'rating_min must be between 0 and 5')
      .max(5, 'rating_min must be between 0 and 5')
      .optional(),

    sort: z.enum(SORT_VALUES).default('rating_desc'),

    page: z.coerce.number()
      .min(1, 'page must be >= 1')
      .refine(Number.isInteger, 'page must be an integer')
      .default(1),

    limit: z.coerce.number()
      .min(1, 'limit must be between 1 and 100')
      .max(100, 'limit must be between 1 and 100')
      .refine(Number.isInteger, 'limit must be an integer')
      .default(20),
  })
  .refine(
    (v) => v.price_min === undefined || v.price_max === undefined || v.price_max >= v.price_min,
    { message: 'price_max must be >= price_min', path: ['price_max'] },
  );

export const listingIdSchema = z.object({
  id: z.coerce.number()
    .min(1, 'id must be a positive integer')
    .refine(Number.isInteger, 'id must be a positive integer'),
});

export type ListingsQuery = z.infer<typeof listingsQuerySchema>;

// Пустые значения игнорируем: "?price_min=" не должно превращаться в 0.
export function cleanQuery(raw: unknown): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (raw && typeof raw === 'object') {
    for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
      if (typeof value === 'string') {
        const trimmed = value.trim();
        if (trimmed !== '') out[key] = trimmed;
      } else if (value !== undefined && value !== null) {
        out[key] = value;
      }
    }
  }
  return out;
}