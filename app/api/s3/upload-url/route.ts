import { requireUserId } from "@/utils/reuqireUserId";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { NextRequest, NextResponse } from "next/server";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { createImageKey, s3Client } from "@/lib/s3";
import {
  ACCEPTED_IMAGE_TYPES,
  MAX_FILE_SIZE,
} from "@/app/dashboard/product/_components/product-schema";
import z from "zod";

const uploadFileSchema = z.object({
  contentType: z.enum(ACCEPTED_IMAGE_TYPES, {
    error: "Only JPG, JPEG, PNG and WEBP images are allowed",
  }),
  contentSize: z
    .number({ error: "Image size is required" })
    .int("Invalid image size")
    .positive("Invalid image size")
    .max(MAX_FILE_SIZE, "Image must be 1MB or smaller"),
  // "uploads" is final. "tmp" is for the profile form, whose API copies the image on save
  folder: z.enum(["uploads", "tmp"]).default("uploads"),
});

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

    const body: unknown = await request.json().catch(() => null);

    const parsed = uploadFileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          message: parsed.error.issues[0].message,
        },
        {
          status: 400,
        },
      );
    }
    const { contentType, contentSize, folder } = parsed.data;

    const imageKey = createImageKey(user.id);

    const command = new PutObjectCommand({
      Bucket: process.env.S3_BUCKET_NAME!,
      Key: `${folder}/${imageKey}`,
      ContentType: contentType,
      ContentLength: contentSize,
    });

    const url = await getSignedUrl(s3Client, command, {
      expiresIn: 60,
      signableHeaders: new Set(["content-type", "content-length"]),
    });

    return NextResponse.json(
      {
        data: {
          url,
          key: imageKey,
        },
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.log(error);
    return NextResponse.json(
      {
        message: "INTERNAl_SERVER_ERROR",
      },
      {
        status: 500,
      },
    );
  }
}
