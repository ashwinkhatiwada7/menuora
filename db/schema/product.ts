import {
  pgTable,
  uuid,
  text,
  varchar,
  boolean,
  integer,
  numeric,
  timestamp,
  foreignKey,
  unique,
  index,
  check,
  decimal,
} from "drizzle-orm/pg-core";

import { user } from "./auth";
import { categories } from "./category";

export const products = pgTable(
  "products",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    userId: text("user_id")
      .notNull()
      .references(() => user.id, {
        onDelete: "cascade",
        onUpdate: "cascade",
      }),

    categoryId: uuid("category_id").references(() => categories.id, {
      onDelete: "restrict",
      onUpdate: "cascade",
    }),

    name: varchar("name", { length: 150 }).notNull(),

    slug: varchar("slug", { length: 180 }).notNull(),

    description: text("description"),
    image: text("image").notNull(),

    // Short attractive text
    highlightText: varchar("highlight_text", {
      length: 255,
    }),

    // Example: ☕, 🍕, ❤️
    emoji: varchar("emoji", { length: 20 }),

    // Example: Bestseller, Popular, New
    badgeText: varchar("badge_text", { length: 50 }),

    // Example: orange, red, green
    badgeColor: varchar("badge_color", { length: 30 }),

    // Base product pricing
    regularPrice: decimal("regular_price", {
      precision: 10,
      scale: 2,
    }).notNull(),

    discountPrice: decimal("discount_price", {
      precision: 10,
      scale: 2,
    }),

    // Product display options
    isFeatured: boolean("is_featured").notNull().default(false),

    // Today's special
    isTodaySpecial: boolean("is_today_special").notNull().default(false),

    isActive: boolean("is_active").notNull().default(true),

    createdAt: timestamp("created_at", {
      withTimezone: true,
    })
      .defaultNow()
      .notNull(),

    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    unique("products_user_slug_unique").on(table.userId, table.slug),

    unique("products_id_user_unique").on(table.id, table.userId),
    foreignKey({
      columns: [table.categoryId, table.userId],
      foreignColumns: [categories.id, categories.userId],
      name: "products_category_user_fk",
    }).onDelete("restrict"),

    index("products_user_category_idx").on(table.userId, table.categoryId),

    index("products_user_active_idx").on(table.userId, table.isActive),
  ],
);
