import { and, count, eq, gte, lte, sql, type SQL } from 'drizzle-orm';
import type { FastifyBaseLogger } from 'fastify';
import { db } from '../db/client';
import { listings, categories, cities } from '../db/schema';
import { gone, invalidParameter, notFound, internalError } from '../http/errors';
import { toListingDetail, toListingSummary, type ListingJoinRow } from '../dto/listing.dto';
import { categoryExists } from './categories.service';
import { recordEvent } from './events.service';
import type { ListingsQuery } from '../validation/query';

// Сортировки переписаны дословно из контракта. Тай-брейк id ASC — последним.
const ORDER_BY: Record<ListingsQuery['sort'], SQL> = {
  rating_desc: sql`${listings.rating} desc nulls last, ${listings.reviewsCount} desc nulls last, ${listings.price} asc nulls last, ${listings.id} asc`,
  reviews_desc: sql`${listings.reviewsCount} desc nulls last, ${listings.rating} desc nulls last, ${listings.price} asc nulls last, ${listings.id} asc`,
  price_asc: sql`${listings.price} asc nulls last, ${listings.rating} desc nulls last, ${listings.id} asc`,
  price_desc: sql`${listings.price} desc nulls last, ${listings.rating} desc nulls last, ${listings.id} asc`,
};

function selection() {
  return {
    id: listings.id,
    title: listings.title,
    specialistName: listings.specialistName,
    categoryId: listings.categoryId,
    categoryName: categories.name,
    cityName: cities.name,
    price: listings.price,
    priceUnit: listings.priceUnit,
    rating: listings.rating,
    reviewsCount: listings.reviewsCount,
    source: listings.source,
    description: listings.description,
    updatedAt: listings.updatedAt,
  };
}

function selectJoined() {
  return db
    .select(selection())
    .from(listings)
    .innerJoin(categories, eq(listings.categoryId, categories.id))
    .innerJoin(cities, eq(listings.citySlug, cities.slug));
}

function buildWhere(q: ListingsQuery): SQL {
  const conditions: SQL[] = [
    eq(listings.isActive, true),
    eq(listings.citySlug, q.city),
  ];

  if (q.category) conditions.push(eq(listings.categoryId, q.category));
  if (q.price_unit) conditions.push(eq(listings.priceUnit, q.price_unit));

  // Сравнение с NULL даёт UNKNOWN → null-значения отсекаются сами.
  if (q.price_min !== undefined) conditions.push(gte(listings.price, q.price_min));
  if (q.price_max !== undefined) conditions.push(lte(listings.price, q.price_max));
  if (q.rating_min !== undefined) conditions.push(gte(listings.rating, String(q.rating_min)));

  return and(...conditions)!;
}

export async function listListings(q: ListingsQuery) {
  // Неизвестная категория — ошибка, а не пустая выдача.
  if (q.category && !(await categoryExists(q.category))) {
    throw invalidParameter('category', 'unknown category');
  }

  const where = buildWhere(q);

  const rows = await selectJoined()
    .where(where)
    .orderBy(ORDER_BY[q.sort])
    .limit(q.limit)
    .offset((q.page - 1) * q.limit);

  // total не зависит от page/limit. JOIN не нужен: все фильтры по listings.
  const [{ total }] = await db
    .select({ total: count() })
    .from(listings)
    .where(where);

  return {
    items: (rows as ListingJoinRow[]).map(toListingSummary),
    page: q.page,
    limit: q.limit,
    total,
    generatedAt: new Date().toISOString(),
  };
}

export async function getListingDetail(id: number, log: FastifyBaseLogger) {
  const rows = await selectJoined().where(eq(listings.id, id)).limit(1);
  if (rows.length === 0) throw notFound();

  const row = rows[0] as ListingJoinRow & { isActive?: boolean };

  const [{ isActive }] = await db
    .select({ isActive: listings.isActive })
    .from(listings)
    .where(eq(listings.id, id));

  if (!isActive) throw gone();

  // Событие пишется только при успешном ответе 200.
  await recordEvent('view', { id: row.id, source: row.source }, log);

  return toListingDetail(row);
}

export async function getRedirectUrl(id: number, log: FastifyBaseLogger): Promise<string> {
  const rows = await db
    .select({
      id: listings.id,
      source: listings.source,
      sourceUrl: listings.sourceUrl,
      isActive: listings.isActive,
    })
    .from(listings)
    .where(eq(listings.id, id))
    .limit(1);

  if (rows.length === 0) throw notFound();
  const row = rows[0];
  if (!row.isActive) throw gone();

  // Защита от open redirect: адрес только из БД и только https.
  if (!row.sourceUrl.startsWith('https://')) {
    log.error({ listingId: id }, 'non-https source_url in database');
    throw internalError();
  }

  await recordEvent('go', { id: row.id, source: row.source }, log);

  return row.sourceUrl;
}