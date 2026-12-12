import { readFileSync } from 'node:fs';
import { z } from 'zod';
import type { RawListing } from '../types';

const rawSchema = z.object({
  source: z.enum(['avito', 'profi', 'yandex']),
  externalId: z.string().min(1),
  url: z.string().min(1),
  title: z.string().min(1),
  specialistName: z.string().nullish(),
  description: z.string().nullish(),
  category: z.string().min(1),
  city: z.string().min(1).default('moscow'),
  priceText: z.string().nullish(),
  priceUnitText: z.string().nullish(),
  ratingText: z.string().nullish(),
  ratingScale: z.number().positive().optional(),
  reviewsText: z.string().nullish(),
});

export function loadManualFile(filePath: string): RawListing[] {
  const parsed = JSON.parse(readFileSync(filePath, 'utf-8'));
  return z.array(rawSchema).parse(parsed) as RawListing[];
}