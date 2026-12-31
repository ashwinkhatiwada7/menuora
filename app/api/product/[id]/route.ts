import {
  serverUpdateProductSchema,
} from "@/app/dashboard/product/_components/product-schema";
import db from "@/db";
import { products } from "@/db/schema";
import { requireUserId } from "@/utils/reuqireUserId";
import { NextRequest, NextResponse } from "next/server";
import z from "zod";
import { and, eq } from "drizzle-orm";
import { deleteFromS3, isOwnImageKey } from "@/lib/s3";
import { slugify } from "@/utils/slugify";
import { revalidateTag } from "next/cache";

interface RouteContext {
  params: Promise<{ id: string }>;
}
export async function PATCH(request: NextRequest, { params }: RouteContext) {
  try {
    const bucketName = process.env.S3_BUCKET_NAME!;

    //validate user , id and request body
    const { id } = await params;
    if (!z.uuid().safeParse(id).success) {
      return NextResponse.json(
        { message: "Invalid product ID" },
        { status: 400 },
      );
    }

    const user = await requireUserId();
    if (!user) {
      return NextResponse.json({ message: "UNAUTHORIZED" }, { status: 401 });
    }

    // malformed JSON becomes null and fails the validation below
    const body: unknown = await request.json().catch(() => null);
    const parsed = serverUpdateProductSchema.safeParse(body);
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

    // Only sent when the image changes, not by the status and today special
    // switches. It is already in uploads/, so only check that this user uploaded it.
    const { image: newImageKey, discountPrice, ...otherFields } = parsed.data;
    if (newImageKey && !isOwnImageKey(user.id, newImageKey)) {
      const message = "Invalid image. Please select the image again";
      return NextResponse.json(
        { message, fieldErrors: { image: [message] } },
        { status: 400 },
      );
    }

    // find the product and check it belongs to this user
    const existingProduct = await db
      .select({
        id: products.id,
        image: products.image,
        regularPrice: products.regularPrice,
        discountPrice: products.discountPrice,
      })
      .from(products)
      .where(and(eq(products.id, id), eq(products.userId, user.id)))
      .limit(1);

    if (existingProduct.length === 0) {
      return NextResponse.json(
        { message: "Product not found" },
        { status: 404 },
      );
    }

    // only changed fields are sent, so compare with the stored prices too
    if (otherFields.regularPrice !== undefined || discountPrice !== undefined) {
      const finalRegularPrice =
        otherFields.regularPrice ?? existingProduct[0].regularPrice;
      const finalDiscountPrice =
        discountPrice ?? existingProduct[0].discountPrice;

      if (
        finalDiscountPrice &&
        Number(finalDiscountPrice) > Number(finalRegularPrice)
      ) {
        const message =
          "Discount price must be less than or equal to regular price";
        return NextResponse.json(
          { message, fieldErrors: { discountPrice: [message] } },
          { status: 400 },
        );
      }
    }

    const oldImageKey = existingProduct[0].image;

    const updateValues: Partial<typeof products.$inferInsert> = {
      ...otherFields,
      //if new image is provided
      ...(newImageKey ? { image: newImageKey } : {}),
      //if the name of the product is changed then slug also need to be changed
      ...(otherFields.name ? { slug: slugify(otherFields.name) } : {}),
      // the column is a decimal, so an empty discount must be null
      ...(discountPrice !== undefined
        ? { discountPrice: discountPrice || null }
        : {}),
    };
    if (Object.keys(updateValues).length === 0) {
      return NextResponse.json(
        { message: "At least one field must be updated" },
        { status: 400 },
      );
    }

    //update the db
    let updated;
    try {
      const [updatedProduct] = await db
        .update(products)
        .set(updateValues)
        .where(and(eq(products.id, id), eq(products.userId, user.id)))
        .returning({
          name: products.name,
        });

      updated = updatedProduct || undefined;
    } catch (error: any) {
      // The new image is kept, because the form reuses its key when the user retries
      const code = error?.cause?.code ?? error?.code;
      if (code === "23505") {
        return NextResponse.json(
          {
            message: "A product with this name already exists",
            fieldErrors: { name: ["A product with this name already exists"] },
          },
          {
            status: 409,
          },
        );
      }
      if (code === "23503") {
        return NextResponse.json(
          {
            message: "Selected category does not exist",
            fieldErrors: { categoryId: ["Selected category does not exist"] },
          },
          {
            status: 400,
          },
        );
      }

      console.error("Could not update the product:", error);
      return NextResponse.json(
        {
          message: "Could not update the product. Please try again",
        },
        {
          status: 500,
        },
      );
    }

    if (!updated) {
      return NextResponse.json(
        {
          message: "Product not found",
        },
        {
          status: 404,
        },
      );
    }

    //db success now delete old image

    if (newImageKey && oldImageKey && oldImageKey !== newImageKey) {
      await deleteFromS3(bucketName, `uploads/${oldImageKey}`);
    }
    revalidateTag("products", { expire: 0 });
    return NextResponse.json({ data: updated }, { status: 200 });
  } catch (error: any) {
    console.error("Unexpected error in product PATCH:", error);
    return NextResponse.json(
      { message: "Could not update the product. Please try again." },
      { status: 500 },
    );
  }
}

//delete product
export async function DELETE(request: NextRequest, { params }: RouteContext) {
  try {
    const bucketName = process.env.S3_BUCKET_NAME!;

    const user = await requireUserId();
    if (!user) {
      return NextResponse.json({ message: "UNAUTHORIZED" }, { status: 401 });
    }

    const { id } = await params;
    if (!z.uuid().safeParse(id).success) {
      return NextResponse.json(
        { message: "Invalid product ID" },
        { status: 400 },
      );
    }

    // deletes only if the product exists and belongs to this user
    const [deletedProduct] = await db
      .delete(products)
      .where(and(eq(products.id, id), eq(products.userId, user.id)))
      .returning({ name: products.name, image: products.image });

    if (!deletedProduct) {
      return NextResponse.json(
        { message: "Product not found" },
        { status: 404 },
      );
    }

    //db success now delete the image
    await deleteFromS3(bucketName, `uploads/${deletedProduct.image}`);

    revalidateTag("products", { expire: 0 });
    return NextResponse.json(
      { data: { name: deletedProduct.name } },
      { status: 200 },
    );
  } catch (error) {
    console.error("Unexpected error in product DELETE:", error);
    return NextResponse.json(
      { message: "Could not delete the product. Please try again." },
      { status: 500 },
    );
  }
}
