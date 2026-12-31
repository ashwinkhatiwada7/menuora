import {
  UpdateCategoryValues,
  updateCategorySchema,
} from "@/app/dashboard/category/_components/category-schema";
import db from "@/db";
import { categories } from "@/db/schema";
import { ApiResponse } from "@/types/api";
import { requireUserId } from "@/utils/reuqireUserId";
import { slugify } from "@/utils/slugify";
import { and, eq } from "drizzle-orm";
import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import z from "zod";

type RouteContext = {
  params: Promise<{ id: string }>;
};

//patch the category
export async function PATCH(
  request: NextRequest,
  { params }: RouteContext,
): Promise<NextResponse<ApiResponse<{ name: string }>>> {
  // 1. Accept the `id` from the URL path params
  const { id } = await params;
  // 3. Validate the ID and payload
  if (!id || id.length === 0) {
    return NextResponse.json(
      { message: "Category ID is required" },
      { status: 400 },
    );
  }
  const user = await requireUserId();
  if (!user) {
    return NextResponse.json({ message: "UNAUTHORIZED" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as UpdateCategoryValues;
    const parsed = updateCategorySchema.safeParse(body);

    if (!parsed.success) {
      const { fieldErrors } = z.flattenError(parsed.error);
      return NextResponse.json(
        {
          message: "Invalid Data",
          fieldErrors,
        },
        { status: 400 },
      );
    }

    const { name, icon, isActive } = parsed.data;

    const [category] = await db
      .update(categories)
      .set({
        name,
        slug: name ? slugify(name) : undefined,
        icon: icon !== undefined ? icon || null : undefined,
        isActive,
      })
      .where(and(eq(categories.id, id), eq(categories.userId, user.id)))
      .returning({ name: categories.name });

    if (!category) {
      return NextResponse.json(
        { message: "Category not found" },
        { status: 404 },
      );
    }

    revalidateTag("categories", { expire: 0 });

    return NextResponse.json(
      {
        data: { name: category.name },
      },
      { status: 200 },
    );
  } catch (error: any) {
    console.error(error);

    if (error?.cause?.code === "23505") {
      return NextResponse.json(
        { message: "Category already exists" },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { message: "INTERNAL_SERVER_ERROR" },
      { status: 500 },
    );
  }
}

//delete category
export async function DELETE(
  request: NextRequest,
  { params }: RouteContext,
): Promise<NextResponse<ApiResponse<{ name: string }>>> {
  const { id } = await params;
  if (!id || id.length === 0) {
    return NextResponse.json(
      {
        message: "Category Id is required",
      },
      {
        status: 400,
      },
    );
  }
  const user = await requireUserId();
  if (!user) {
    return NextResponse.json({ message: "UNAUTHORIZED" }, { status: 401 });
  }

  try {
    const [category] = await db
      .delete(categories)
      .where(and(eq(categories.id, id), eq(categories.userId, user.id)))
      .returning({ name: categories.name });

    if (!category) {
      return NextResponse.json(
        { message: "Category not found" },
        { status: 404 },
      );
    }

    revalidateTag("categories", { expire: 0 });

    return NextResponse.json(
      { data: { name: category.name } },
      { status: 200 },
    );
  } catch (error: unknown) {
    console.error(error);

    const code =
      error instanceof Error
        ? (error.cause as { code?: string } | undefined)?.code
        : undefined;

    if (code === "23503") {
      return NextResponse.json(
        {
          message:
            "Category cannot be deleted because it is used by one or more products",
        },
        { status: 409 },
      );
    }

    return NextResponse.json(
      { message: "INTERNAL_SERVER_ERROR" },
      { status: 500 },
    );
  }
}
