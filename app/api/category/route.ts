import {
  categoryFilterQuerySchema,
  createCategorySchema,
  CreateCategoryValues,
} from "@/app/dashboard/category/_components/category-schema";
import db from "@/db";
import { categories } from "@/db/schema";
import { ApiResponse } from "@/types/api";
import { Category } from "@/types/category-types";
import { parseLimit, parsePage } from "@/utils/pagination";
import { requireUserId } from "@/utils/reuqireUserId";
import { slugify } from "@/utils/slugify";
import { and, eq, ilike, desc, count } from "drizzle-orm";
import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import z from "zod";

export async function POST(
  request: NextRequest,
): Promise<NextResponse<ApiResponse<{ name: string }>>> {
  const user = await requireUserId();
  if (!user) {
    return NextResponse.json(
      {
        message: "UNAUTHORIZED",
      },
      {
        status: 401,
      },
    );
  }

  try {
    const body = (await request.json()) as CreateCategoryValues;
    const parsed = createCategorySchema.safeParse(body);

    if (!parsed.success) {
      const { fieldErrors } = z.flattenError(parsed.error);
      return NextResponse.json(
        {
          message: "Invalid Data ",
          fieldErrors: fieldErrors,
        },
        {
          status: 400,
        },
      );
    }

    const { name, icon } = parsed.data;
    const slug = slugify(name);

    const [category] = await db
      .insert(categories)
      .values({
        name: name,
        slug: slug,
        icon: icon || null,
        userId: user.id,
      })
      .returning({ name: categories.name });
    revalidateTag(`categories:${user.id}`, { expire: 0 });
    return NextResponse.json(
      {
        data: {
          name: category.name,
        },
      },
      {
        status: 201,
      },
    );
  } catch (error: any) {
    console.error(error);

    const code = error?.cause.code;
    if (code === "23505") {
      return NextResponse.json(
        {
          message: "Category already exists",
        },
        {
          status: 409,
        },
      );
    }

    return NextResponse.json(
      {
        message: "INTERNAL_SERVER_ERROR",
      },
      {
        status: 500,
      },
    );
  }
}

export async function GET(
  request: NextRequest,
): Promise<NextResponse<ApiResponse<Category[]>>> {
  try {
    const user = await requireUserId();
    if (!user) {
      return NextResponse.json(
        {
          message: "UNAUTHORIZED",
        },
        {
          status: 401,
        },
      );
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") ?? "";
    const page = searchParams.get("page");
    const limit = searchParams.get("limit");
    const { status } = categoryFilterQuerySchema.parse({
      status: searchParams.get("status") ?? "",
    });

    const conditions = [eq(categories.userId, user.id)];

    if (search.trim()) {
      conditions.push(ilike(categories.name, `%${search}%`));
    }
    if (status) {
      conditions.push(eq(categories.isActive, status === "active"));
    }
    const Page = Number(parsePage(page));
    const Limit = Number(parseLimit(limit));
    const offset = (Page - 1) * Limit;
    const whereClause = and(...conditions);

    const [data, [{ total }]] = await Promise.all([
      db
        .select()
        .from(categories)
        .where(whereClause)
        .limit(Limit)
        .offset(offset)
        .orderBy(desc(categories.createdAt)),

      db.select({ total: count() }).from(categories).where(whereClause),
    ]);

    const totalPages = Math.ceil(total / Limit);

    return NextResponse.json(
      {
        data: data,
        meta: {
          total: total,
          totalPages: totalPages,
          page: Page,
          limit: Limit,
          hasNextPage: Page < totalPages,
          hasPreviousPage: Page > 1,
        },
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    return NextResponse.json(
      {
        message: "INTERNAL_SERVER_ERROR",
      },
      {
        status: 500,
      },
    );
  }
}
