import { sql } from 'drizzle-orm';
import {
  pgTable, text, integer, numeric, boolean, timestamp, jsonb,
  serial, bigserial, index, unique, check,
} from 'drizzle-orm/pg-core';

// ── Справочник видов услуг ────────────────────────────────
export const categories = pgTable('categories', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
}, (t) => [
  check('categories_id_slug', sql`${t.id} ~ '^[a-z][a-z0-9-]{1,31}$'`),
  check('categories_name_len', sql`char_length(${t.name}) between 1 and 60`),
]);

// ── Справочник городов: slug на вход, название на выход ───
export const cities = pgTable('cities', {
  slug: text('slug').primaryKey(),
  name: text('name').notNull(),
}, (t) => [
  check('cities_slug_pattern', sql`${t.slug} ~ '^[a-z][a-z0-9-]{1,31}$'`),
  check('cities_name_len', sql`char_length(${t.name}) between 1 and 80`),
]);

// ── Объявления ────────────────────────────────────────────
export const listings = pgTable('listings', {
  id: serial('id').primaryKey(),

  source: text('source').notNull(),
  externalId: text('external_id').notNull(),   // наружу не отдаётся
  sourceUrl: text('source_url').notNull(),     // наружу не отдаётся

  categoryId: text('category_id').notNull().references(() => categories.id),
  citySlug: text('city_slug').notNull().references(() => cities.slug),

  title: text('title').notNull(),
  specialistName: text('specialist_name').notNull(),
  description: text('description'),

  price: integer('price'),
  priceUnit: text('price_unit'),
  rating: numeric('rating', { precision: 2, scale: 1 }),
  reviewsCount: integer('reviews_count'),

  isActive: boolean('is_active').notNull().default(true),

  firstSeenAt: timestamp('first_seen_at', { withTimezone: true }).notNull().defaultNow(),
  lastSeenAt: timestamp('last_seen_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),

  raw: jsonb('raw').notNull().default({}),
}, (t) => [
  unique('listings_source_external_uq').on(t.source, t.externalId),

  check('listings_source_enum', sql`${t.source} in ('avito','profi','yandex')`),
  check('listings_unit_enum', sql`${t.priceUnit} is null or ${t.priceUnit} in ('service','hour','m2')`),

  // Контракт: priceUnit = null допустим только при price = null
  check('listings_price_pair', sql`
    (${t.price} is null and ${t.priceUnit} is null)
    or (${t.price} is not null and ${t.priceUnit} is not null)
  `),

  check('listings_price_nonneg', sql`${t.price} is null or ${t.price} >= 0`),
  check('listings_rating_range', sql`${t.rating} is null or (${t.rating} >= 0 and ${t.rating} <= 5)`),
  check('listings_reviews_nonneg', sql`${t.reviewsCount} is null or ${t.reviewsCount} >= 0`),
  check('listings_title_len', sql`char_length(${t.title}) between 1 and 200`),
  check('listings_specialist_len', sql`char_length(${t.specialistName}) between 1 and 120`),
  check('listings_description_len', sql`${t.description} is null or char_length(${t.description}) <= 4000`),
  check('listings_url_https', sql`${t.sourceUrl} ~ '^https://'`),

  index('listings_catalog_idx').on(t.isActive, t.citySlug, t.categoryId),
  index('listings_rating_idx').on(t.rating),
  index('listings_price_idx').on(t.price),
  index('listings_reviews_idx').on(t.reviewsCount),
  index('listings_updated_idx').on(t.updatedAt),
]);

// ── События: view и go, из них считается ключевая метрика ─
export const listingEvents = pgTable('listing_events', {
  id: bigserial('id', { mode: 'number' }).primaryKey(),
  listingId: integer('listing_id').notNull()
    .references(() => listings.id, { onDelete: 'cascade' }),
  source: text('source').notNull(),
  eventType: text('event_type').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  check('listing_events_type', sql`${t.eventType} in ('view','go')`),
  index('listing_events_type_time_idx').on(t.eventType, t.createdAt),
  index('listing_events_listing_idx').on(t.listingId, t.createdAt),
]);