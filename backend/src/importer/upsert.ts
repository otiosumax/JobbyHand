import { sql } from 'drizzle-orm';
import { db } from '../db/client';
import { listings } from '../db/schema';
import type { NormalizedListing } from './types';

export async function upsertListings(items: NormalizedListing[]) {
  if (items.length === 0) return { processed: 0 };

  const CHUNK = 500;
  let processed = 0;

  for (let i = 0; i < items.length; i += CHUNK) {
    const chunk = items.slice(i, i + CHUNK);

    await db.insert(listings).values(chunk).onConflictDoUpdate({
      target: [listings.source, listings.externalId],
      set: {
        categoryId: sql`excluded.category_id`,
        citySlug: sql`excluded.city_slug`,
        title: sql`excluded.title`,
        specialistName: sql`excluded.specialist_name`,
        description: sql`excluded.description`,
        price: sql`excluded.price`,
        priceUnit: sql`excluded.price_unit`,
        rating: sql`excluded.rating`,
        reviewsCount: sql`excluded.reviews_count`,
        sourceUrl: sql`excluded.source_url`,
        raw: sql`excluded.raw`,
        isActive: true,
        lastSeenAt: sql`now()`,
        updatedAt: sql`now()`,
      },
    });

    processed += chunk.length;
  }

  return { processed };
}