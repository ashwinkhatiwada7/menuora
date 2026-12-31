import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { and, count, desc, eq, ilike } from "drizzle-orm";
import db from "@/db";
import { categories } from "@/db/schema";
import { requireUserId } from "@/utils/reuqireUserId";
import { parseLimit, parsePage } from "@/utils/pagination";
import type { ApiSuccessResponse } from "@/types/api";
import type { Category } from "@/types/category-types";
import { redirect } from "next/navigation";

export interface GetCategoriesParams {
  page?: string;
  limit?: string;
  search?: string;
  status?: string;
}

export async function getCategoriesByUserId(
  userId: string,
  { page = "1", limit = "10", search, status }: GetCategoriesParams,
): Promise<ApiSuccessResponse<Category[]>> {
  //   "use cache";
  //   cacheLife("hours"); // categories change rarely
  //   cacheTag(`categories:${userId}`);

  const Page = Number(parsePage(page));
  const Limit = Number(parseLimit(limit));
  const conditions = [eq(categories.userId, userId)];
  if (search?.trim())
    conditions.push(ilike(categories.name, `%${search.trim()}%`));
  if (status === "active" || status === "inactive") {
    conditions.push(eq(categories.isActive, status === "active"));
  }
  const whereClause = and(...conditions);

  const [data, [{ total }]] = await Promise.all([
    db
      .select()
      .from(categories)
      .where(whereClause)
      .limit(Limit)
      .offset((Page - 1) * Limit)
      .orderBy(desc(categories.createdAt)),
    db.select({ total: count() }).from(categories).where(whereClause),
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

export async function getCategoriesForCurrentUser(
  params: GetCategoriesParams = {},
) {
  const user = await requireUserId();
  if (!user) redirect("/login");
  return getCategoriesByUserId(user.id, params);
}
