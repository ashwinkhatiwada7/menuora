import { defineRelations } from "drizzle-orm";
import { account, session, user } from "./auth";
import { products } from "./product";
import { categories } from "./category";
import { cafes } from "./cafe";

export const relations = defineRelations(
  { user, account, session, products, categories, cafes },
  (r) => ({
    user: {
      sessions: r.many.session(),
      account: r.many.account(),
      cafe: r.one.cafes({
        from: r.user.id,
        to: r.cafes.userId,
      }),
      categories: r.many.categories({
        from: r.user.id,
        to: r.categories.userId,
      }),
      products: r.many.products({
        from: r.user.id,
        to: r.products.userId,
      }),
    },

    session: {
      user: r.one.user({
        from: r.session.userId,
        to: r.user.id,
      }),
    },

    account: {
      user: r.one.user({
        from: r.account.userId,
        to: r.user.id,
      }),
    },

    cafes: {
      owner: r.one.user({
        from: r.cafes.userId,
        to: r.user.id,
      }),
    },

    // CATEGORY
    categories: {
      owner: r.one.user({
        from: r.categories.userId,
        to: r.user.id,
      }),

      products: r.many.products({
        from: r.categories.id,
        to: r.products.categoryId,
      }),
    },

    // PRODUCT
    products: {
      owner: r.one.user({
        from: r.products.userId,
        to: r.user.id,
      }),

      category: r.one.categories({
        from: r.products.categoryId,
        to: r.categories.id,
      }),
    },
  }),
);
