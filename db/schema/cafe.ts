import {
  pgTable,
  uuid,
  text,
  varchar,
  timestamp,
  uniqueIndex,
  integer,
  jsonb,
} from "drizzle-orm/pg-core";

import type { CafeSocials } from "../../lib/social-platforms";
import { user } from "./auth";

export const cafes = pgTable(
  "cafes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, {
        onDelete: "cascade",
        onUpdate: "cascade",
      }),
    description: text("description"),
    tagline: varchar("tagline", { length: 255 }),
    logoUrl: text("logo_url"),
    coverImageUrl: text("cover_image_url"),
    phone: varchar("phone", { length: 30 }),
    provice: text("province"),
    district: text("district"),
    city: varchar("city", { length: 100 }),
    address: text("address"),
    staffCount: integer("staff_count"),
    website: text("website"),
    // e.g. { "facebook": "https://facebook.com/mycafe" }
    socials: jsonb("socials").$type<CafeSocials>().notNull().default({}),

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
  (table) => [uniqueIndex("cafes_user_id_idx").on(table.userId)],
);
