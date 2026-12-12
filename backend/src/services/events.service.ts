import type { FastifyBaseLogger } from 'fastify';
import { db } from '../db/client';
import { listingEvents } from '../db/schema';

export type EventType = 'view' | 'go';

export async function recordEvent(
  type: EventType,
  listing: { id: number; source: string },
  log: FastifyBaseLogger,
): Promise<void> {
  try {
    await db.insert(listingEvents).values({
      listingId: listing.id,
      source: listing.source,
      eventType: type,
    });
  } catch (err) {
    // Аналитика не должна ломать пользовательский сценарий.
    log.warn({ err, listingId: listing.id, type }, 'failed to record event');
  }
}