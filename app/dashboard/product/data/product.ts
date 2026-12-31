import { requireUserId } from "@/utils/reuqireUserId";
import { redirect } from "next/navigation";

import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { and, count, desc, eq, getTableColumns, ilike } from "drizzle-orm";
import db from "@/db";
import { categories, products } from "@/db/schema";
import { parseLimit, parsePage } from "@/utils/pagination";
import type { ApiSuccessResponse } from "@/types/api";
import type { Product } from "@/types/product-types";
export interface GetProductsParams {
  page?: string;
  limit?: string;
  search?: string;
  status?: string;
  category?: string;
}

export async function getProductsByUserId(
  userId: string,
  { page = "1", limit = "10", search, status, category }: GetProductsParams,
): Promise<ApiSuccessResponse<Product[]>> {
  // "use cache";
  // cacheLife("minutes");
  // cacheTag(`products:${userId}`);

  const Page = Number(parsePage(page));
  const Limit = Number(parseLimit(limit));
  const offset = (Page - 1) * Limit;

  const conditions = [eq(products.userId, userId)];
  if (status === "active" || status === "inactive") {
    conditions.push(eq(products.isActive, status === "active"));
  }
  if (search?.trim()) {
    conditions.push(ilike(products.name, `%${search.trim()}%`));
  }
  if (category?.trim()) {
    conditions.push(eq(products.categoryId, category.trim()));
  }
  const whereClause = and(...conditions);

  const [data, [{ total }]] = await Promise.all([
    db
      .select({
        ...getTableColumns(products),
        categoryName: categories.name,
      })
      .from(products)
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .where(whereClause)
      .limit(Limit)
      .offset(offset)
      .orderBy(desc(products.createdAt)),
    db.select({ total: count() }).from(products).where(whereClause),
  ]);

  const totalPages = Math.ceil(total / Limit);
  return {
    data,
    meta: {
      total,
      totalPages,
      page: Page,
      limit: Limit,
      hasNextPage: Page < totalPages,
      hasPreviousPage: Page > 1,
    },
  };
}

export async function getProductsForCurrentUser(
  params: GetProductsParams = {},
) {
  const user = await requireUserId();
  if (!user) redirect("/login");
  return getProductsByUserId(user.id, params);
}
