import path from 'node:path';
import { and, eq, lt } from 'drizzle-orm';
import { db, pool } from '../db/client';
import { listings } from '../db/schema';
import { loadManualFile } from './sources/manual';
import { normalizeListing } from './normalize';
import { upsertListings } from './upsert';
import type { NormalizedListing } from './types';

async function main() {
  const startedAt = new Date();
  const file = process.argv[2]?.startsWith('--')
    ? path.resolve('data/listings.manual.json')
    : path.resolve(process.argv[2] ?? 'data/listings.manual.json');

  const dryRun = process.argv.includes('--dry-run');
  const sweep = process.argv.includes('--sweep');

  const rawItems = loadManualFile(file);
  const normalized: NormalizedListing[] = [];
  const warnings: string[] = [];
  const rejected: string[] = [];

  for (const raw of rawItems) {
    const result = normalizeListing(raw);
    if (result.ok) {
      normalized.push(result.listing);
      warnings.push(...result.warnings);
    } else {
      rejected.push(result.reason);
    }
  }

  const filled = (fn: (n: NormalizedListing) => unknown) =>
    normalized.filter((n) => fn(n) !== null && fn(n) !== undefined).length;

  console.log(`Read: ${rawItems.length}, normalized: ${normalized.length}, rejected: ${rejected.length}`);
  console.log(`With price:  ${filled((n) => n.price)}/${normalized.length}`);
  console.log(`With rating: ${filled((n) => n.rating)}/${normalized.length}`);
  warnings.forEach((w) => console.warn(`  warn: ${w}`));
  rejected.forEach((r) => console.warn(`  reject: ${r}`));

  if (dryRun) {
    console.log(JSON.stringify(normalized, null, 2));
    return;
  }

  const { processed } = await upsertListings(normalized);
  console.log(`Upserted: ${processed}`);

  // Помечаем снятыми те, которых не было в этом полном проходе источника.
  if (sweep) {
    const sources = [...new Set(normalized.map((n) => n.source))];
    for (const source of sources) {
      const deactivated = await db
        .update(listings)
        .set({ isActive: false })
        .where(and(
          eq(listings.source, source),
          lt(listings.lastSeenAt, startedAt),
        ))
        .returning({ id: listings.id });
      console.log(`Sweep ${source}: deactivated ${deactivated.length}`);
    }
  }
}

main()
  .catch((err) => { console.error(err); process.exitCode = 1; })
  .finally(() => pool.end());