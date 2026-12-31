import {
  productFilterStatusSchema,
  serverProductSchema,
  ServerProductValues,
} from "@/app/dashboard/product/_components/product-schema";
import db from "@/db";
import { products } from "@/db/schema";
import { isOwnImageKey } from "@/lib/s3";
import { parseLimit, parsePage } from "@/utils/pagination";
import { requireUserId } from "@/utils/reuqireUserId";
import { slugify } from "@/utils/slugify";
import { and, count, eq, ilike } from "drizzle-orm";
import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import z from "zod";

export async function POST(request: NextRequest) {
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
    const body = (await request.json()) as ServerProductValues;
    const parsed = serverProductSchema.safeParse(body);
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
    // the image is already in uploads/, so only check that this user uploaded it
    if (!isOwnImageKey(user.id, parsed.data.image)) {
      const message = "Invalid image. Please select the image again";
      return NextResponse.json(
        { message, fieldErrors: { image: [message] } },
        { status: 400 },
      );
    }
    const productSlug = slugify(parsed.data.name);

    const [product] = await db
      .insert(products)
      .values({
        ...parsed.data,
        // the column is a decimal, so an empty discount must be null
        discountPrice: parsed.data.discountPrice || null,
        userId: user.id,
        slug: productSlug,
      })
      .returning({ name: products.name });

    revalidateTag("products", { expire: 0 });

    return NextResponse.json(
      {
        data: {
          name: product.name,
        },
      },
      {
        status: 201,
      },
    );
  } catch (error: any) {
    // The image is kept, because the form reuses its key when the user retries
    const code = error?.cause?.code ?? error?.code;

    if (code === "23505") {
      return NextResponse.json(
        {
          message: "Product already exists",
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

export async function GET(request: NextRequest) {
  try {
    //auth check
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
    const category = searchParams.get("category")?.trim();

    const { status } = productFilterStatusSchema.parse({
      status: searchParams.get("status") ?? "",
    });
    const conditions = [eq(products.userId, user.id)];

    const relationalWhere = {
      userId: user.id,
      ...(status ? { isActive: status === "active" } : {}),
      ...(search.trim() ? { name: { ilike: `%${search}%` } } : {}),
      ...(category?.trim() ? { categoryId: category } : {}),
    };
    const Page = Number(parsePage(page));
    const Limit = Number(parseLimit(limit));
    const offset = (Page - 1) * Limit;
    const whereClause = and(...conditions);

    const [data, [{ total }]] = await Promise.all([
      db.query.products.findMany({
        where: relationalWhere,
        limit: Limit,
        offset: offset,
        orderBy: { createdAt: "desc" },
        with: {
          category: {
            columns: { name: true }, // only fetch category name
          },
        },
      }),

      db.select({ total: count() }).from(products).where(whereClause),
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
