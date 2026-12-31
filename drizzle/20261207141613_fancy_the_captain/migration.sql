DROP TABLE "product_variants";--> statement-breakpoint
ALTER TABLE "products" RENAME COLUMN "discounted_price" TO "discount_price";--> statement-breakpoint
ALTER TABLE "products" DROP CONSTRAINT "products_pricing_check";--> statement-breakpoint
ALTER TABLE "products" DROP CONSTRAINT "products_today_special_dates_check";--> statement-breakpoint
ALTER TABLE "products" DROP COLUMN "has_variants";--> statement-breakpoint
ALTER TABLE "products" DROP COLUMN "today_special_message";--> statement-breakpoint
ALTER TABLE "products" DROP COLUMN "today_special_starts_at";--> statement-breakpoint
ALTER TABLE "products" DROP COLUMN "today_special_ends_at";--> statement-breakpoint
ALTER TABLE "products" ALTER COLUMN "regular_price" SET DATA TYPE numeric(10,2) USING "regular_price"::numeric(10,2);--> statement-breakpoint
ALTER TABLE "products" ALTER COLUMN "regular_price" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "products" ALTER COLUMN "discount_price" SET DATA TYPE numeric(10,2) USING "discount_price"::numeric(10,2);--> statement-breakpoint
ALTER TABLE "products" ALTER COLUMN "discount_price" SET NOT NULL;