import {
  pgTable,
  uuid,
  text,
  varchar,
  boolean,
  integer,
  timestamp,
  unique,
  index,
} from "drizzle-orm/pg-core";

import { user } from "./auth";

export const categories = pgTable(
  "categories",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade", onUpdate: "cascade" }),

    name: varchar("name", { length: 120 }).notNull(),

    slug: varchar("slug", { length: 140 }).notNull(),

    // Example: coffee, pizza, dessert or 🍕
    icon: varchar("icon", { length: 100 }),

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
    unique("categories_user_slug_unique").on(table.userId, table.slug),

    unique("categories_id_user_unique").on(table.id, table.userId),
    index("categories__user_active").on(table.userId, table.isActive),
    index("categories_user_idx").on(table.userId, table.isActive),
  ],
);
