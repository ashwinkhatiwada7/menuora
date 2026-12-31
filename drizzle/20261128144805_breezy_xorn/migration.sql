CREATE TABLE "cafes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" text NOT NULL,
	"description" text,
	"tagline" varchar(255),
	"logo_url" text,
	"cover_image_url" text,
	"phone" varchar(30) NOT NULL,
	"email" varchar(255),
	"province" text NOT NULL,
	"district" text NOT NULL,
	"city" varchar(100) NOT NULL,
	"address" text NOT NULL,
	"staff_count" integer NOT NULL,
	"website" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "products" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" text NOT NULL,
	"category_id" uuid,
	"name" varchar(150) NOT NULL,
	"slug" varchar(180) NOT NULL,
	"description" text,
	"image" text NOT NULL,
	"highlight_text" varchar(255),
	"emoji" varchar(20),
	"badge_text" varchar(50),
	"badge_color" varchar(30),
	"regular_price" integer,
	"discounted_price" integer,
	"has_variants" boolean DEFAULT false NOT NULL,
	"is_featured" boolean DEFAULT false NOT NULL,
	"is_today_special" boolean DEFAULT false NOT NULL,
	"today_special_message" varchar(255),
	"today_special_starts_at" timestamp with time zone,
	"today_special_ends_at" timestamp with time zone,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "products_user_slug_unique" UNIQUE("user_id","slug"),
	CONSTRAINT "products_id_user_unique" UNIQUE("id","user_id"),
	CONSTRAINT "products_pricing_check" CHECK (
        (
          "has_variants" = true
          AND "regular_price" IS NULL
          AND "discounted_price" IS NULL
        )
        OR
        (
          "has_variants" = false
          AND "regular_price" IS NOT NULL
          AND "regular_price" > 0
          AND (
            "discounted_price" IS NULL
            OR (
              "discounted_price" > 0
              AND "discounted_price" < "regular_price"
            )
          )
        )
      ),
	CONSTRAINT "products_today_special_dates_check" CHECK (
        "today_special_ends_at" IS NULL
        OR "today_special_starts_at" IS NULL
        OR "today_special_ends_at" > "today_special_starts_at"
      )
);
--> statement-breakpoint
CREATE TABLE "categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" text NOT NULL,
	"name" varchar(120) NOT NULL,
	"slug" varchar(140) NOT NULL,
	"icon" varchar(100),
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "categories_user_slug_unique" UNIQUE("user_id","slug"),
	CONSTRAINT "categories_id_user_unique" UNIQUE("id","user_id")
);
--> statement-breakpoint
CREATE TABLE "product_variants" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" text NOT NULL,
	"product_id" uuid,
	"name" varchar(100) NOT NULL,
	"regular_price" integer NOT NULL,
	"discounted_price" integer,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "variants_product_name_unique" UNIQUE("product_id","name"),
	CONSTRAINT "variants_price_check" CHECK (
        "regular_price" > 0
        AND (
          "discounted_price" IS NULL
          OR (
            "discounted_price" > 0
            AND "discounted_price" < "regular_price"
          )
        )
      )
);
--> statement-breakpoint
CREATE UNIQUE INDEX "cafes_user_id_idx" ON "cafes" ("user_id");--> statement-breakpoint
CREATE INDEX "products_user_category_idx" ON "products" ("user_id","category_id");--> statement-breakpoint
CREATE INDEX "products_user_active_idx" ON "products" ("user_id","is_active");--> statement-breakpoint
CREATE INDEX "categories__user_active" ON "categories" ("user_id","is_active");--> statement-breakpoint
CREATE INDEX "categories_user_idx" ON "categories" ("user_id","is_active");--> statement-breakpoint
CREATE INDEX "variants_product_idx" ON "product_variants" ("product_id","is_active");--> statement-breakpoint
ALTER TABLE "cafes" ADD CONSTRAINT "cafes_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;--> statement-breakpoint
ALTER TABLE "products" ADD CONSTRAINT "products_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;--> statement-breakpoint
ALTER TABLE "products" ADD CONSTRAINT "products_category_id_categories_id_fkey" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;--> statement-breakpoint
ALTER TABLE "products" ADD CONSTRAINT "products_category_user_fk" FOREIGN KEY ("category_id","user_id") REFERENCES "categories"("id","user_id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "categories" ADD CONSTRAINT "categories_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;--> statement-breakpoint
ALTER TABLE "product_variants" ADD CONSTRAINT "product_variants_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;--> statement-breakpoint
ALTER TABLE "product_variants" ADD CONSTRAINT "product_variants_product_id_products_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE CASCADE ON UPDATE CASCADE;--> statement-breakpoint
ALTER TABLE "product_variants" ADD CONSTRAINT "variants_product_user_fk" FOREIGN KEY ("product_id","user_id") REFERENCES "products"("id","user_id") ON DELETE CASCADE;