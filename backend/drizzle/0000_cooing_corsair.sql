CREATE TABLE "categories" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	CONSTRAINT "categories_id_slug" CHECK ("categories"."id" ~ '^[a-z][a-z0-9-]{1,31}$'),
	CONSTRAINT "categories_name_len" CHECK (char_length("categories"."name") between 1 and 60)
);
--> statement-breakpoint
CREATE TABLE "cities" (
	"slug" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	CONSTRAINT "cities_slug_pattern" CHECK ("cities"."slug" ~ '^[a-z][a-z0-9-]{1,31}$'),
	CONSTRAINT "cities_name_len" CHECK (char_length("cities"."name") between 1 and 80)
);
--> statement-breakpoint
CREATE TABLE "listing_events" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"listing_id" integer NOT NULL,
	"source" text NOT NULL,
	"event_type" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "listing_events_type" CHECK ("listing_events"."event_type" in ('view','go'))
);
--> statement-breakpoint
CREATE TABLE "listings" (
	"id" serial PRIMARY KEY NOT NULL,
	"source" text NOT NULL,
	"external_id" text NOT NULL,
	"source_url" text NOT NULL,
	"category_id" text NOT NULL,
	"city_slug" text NOT NULL,
	"title" text NOT NULL,
	"specialist_name" text NOT NULL,
	"description" text,
	"price" integer,
	"price_unit" text,
	"rating" numeric(2, 1),
	"reviews_count" integer,
	"is_active" boolean DEFAULT true NOT NULL,
	"first_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"raw" jsonb DEFAULT '{}'::jsonb NOT NULL,
	CONSTRAINT "listings_source_external_uq" UNIQUE("source","external_id"),
	CONSTRAINT "listings_source_enum" CHECK ("listings"."source" in ('avito','profi','yandex')),
	CONSTRAINT "listings_unit_enum" CHECK ("listings"."price_unit" is null or "listings"."price_unit" in ('service','hour','m2')),
	CONSTRAINT "listings_price_pair" CHECK (
    ("listings"."price" is null and "listings"."price_unit" is null)
    or ("listings"."price" is not null and "listings"."price_unit" is not null)
  ),
	CONSTRAINT "listings_price_nonneg" CHECK ("listings"."price" is null or "listings"."price" >= 0),
	CONSTRAINT "listings_rating_range" CHECK ("listings"."rating" is null or ("listings"."rating" >= 0 and "listings"."rating" <= 5)),
	CONSTRAINT "listings_reviews_nonneg" CHECK ("listings"."reviews_count" is null or "listings"."reviews_count" >= 0),
	CONSTRAINT "listings_title_len" CHECK (char_length("listings"."title") between 1 and 200),
	CONSTRAINT "listings_specialist_len" CHECK (char_length("listings"."specialist_name") between 1 and 120),
	CONSTRAINT "listings_description_len" CHECK ("listings"."description" is null or char_length("listings"."description") <= 4000),
	CONSTRAINT "listings_url_https" CHECK ("listings"."source_url" ~ '^https://')
);
--> statement-breakpoint
ALTER TABLE "listing_events" ADD CONSTRAINT "listing_events_listing_id_listings_id_fk" FOREIGN KEY ("listing_id") REFERENCES "public"."listings"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listings" ADD CONSTRAINT "listings_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "listings" ADD CONSTRAINT "listings_city_slug_cities_slug_fk" FOREIGN KEY ("city_slug") REFERENCES "public"."cities"("slug") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "listing_events_type_time_idx" ON "listing_events" USING btree ("event_type","created_at");--> statement-breakpoint
CREATE INDEX "listing_events_listing_idx" ON "listing_events" USING btree ("listing_id","created_at");--> statement-breakpoint
CREATE INDEX "listings_catalog_idx" ON "listings" USING btree ("is_active","city_slug","category_id");--> statement-breakpoint
CREATE INDEX "listings_rating_idx" ON "listings" USING btree ("rating");--> statement-breakpoint
CREATE INDEX "listings_price_idx" ON "listings" USING btree ("price");--> statement-breakpoint
CREATE INDEX "listings_reviews_idx" ON "listings" USING btree ("reviews_count");--> statement-breakpoint
CREATE INDEX "listings_updated_idx" ON "listings" USING btree ("updated_at");