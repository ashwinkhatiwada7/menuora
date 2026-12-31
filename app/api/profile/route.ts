import { randomUUID } from "crypto";
import { CopyObjectCommand } from "@aws-sdk/client-s3";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import {
  updateProfileSchema,
  UpdateProfileValues,
} from "@/app/dashboard/profile/_components/profile-schema";
import db from "@/db";
import { cafes } from "@/db/schema";
import type { CafeSocials } from "@/lib/social-platforms";
import { deleteFromS3, s3Client } from "@/lib/s3";
import { requireUserId } from "@/utils/reuqireUserId";

// copies tmp/<tmpKey> to uploads/<new uuid>. The final name is always made here,
// so a request can never overwrite or delete a file it did not create.
async function publishImage(bucket: string, tmpKey: string) {
  const key = randomUUID();
  await s3Client.send(
    new CopyObjectCommand({
      Bucket: bucket,
      CopySource: `${bucket}/tmp/${encodeURIComponent(tmpKey)}`,
      Key: `uploads/${key}`,
    }),
  );
  return key;
}

function emptyToNull(value: string | undefined) {
  return value === "" ? null : value;
}

// undefined values are skipped by drizzle, so only the sent fields are updated
function toCafeColumns(
  data: UpdateProfileValues,
  savedSocials: CafeSocials = {},
): Partial<typeof cafes.$inferInsert> {
  const staffCount = emptyToNull(data.staffCount);
  return {
    tagline: emptyToNull(data.tagline),
    description: emptyToNull(data.description),
    website: emptyToNull(data.website),
    staffCount: staffCount ? Number(staffCount) : (staffCount as null | undefined),
    phone: emptyToNull(data.phone),
    provice: emptyToNull(data.province),
    district: emptyToNull(data.district),
    city: emptyToNull(data.city),
    address: emptyToNull(data.address),
    // keep the links that were not sent, and drop the ones sent as empty
    socials:
      data.socials &&
      Object.fromEntries(
        Object.entries({ ...savedSocials, ...data.socials }).filter(
          ([, url]) => url,
        ),
      ),
  };
}

// updates the logged in user's cafe profile, or creates it on the first save
export async function PATCH(request: NextRequest) {
  const bucketName = process.env.S3_BUCKET_NAME!;
  const newImageKeys: string[] = [];

  try {
    const user = await requireUserId();
    if (!user) {
      return NextResponse.json({ message: "UNAUTHORIZED" }, { status: 401 });
    }

    const body: unknown = await request.json().catch(() => null);

    const [existing] = await db
      .select({
        logoUrl: cafes.logoUrl,
        coverImageUrl: cafes.coverImageUrl,
        socials: cafes.socials,
      })
      .from(cafes)
      .where(eq(cafes.userId, user.id))
      .limit(1);

    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      // nested fields get names like "socials.facebook", same as in the form
      const fieldErrors: Record<string, string[]> = {};
      for (const { path, message } of parsed.error.issues) {
        (fieldErrors[path.join(".")] ??= []).push(message);
      }
      return NextResponse.json(
        { message: "Invalid Data", fieldErrors },
        { status: 400 },
      );
    }

    const { logo, coverImage } = parsed.data;
    const values = toCafeColumns(parsed.data, existing?.socials);

    if (logo !== undefined) {
      values.logoUrl = logo && (await publishImage(bucketName, logo));
      if (values.logoUrl) newImageKeys.push(values.logoUrl);
    }
    if (coverImage !== undefined) {
      values.coverImageUrl =
        coverImage && (await publishImage(bucketName, coverImage));
      if (values.coverImageUrl) newImageKeys.push(values.coverImageUrl);
    }

    // creates the cafe if this user has none, otherwise updates the sent fields
    const [saved] = await db
      .insert(cafes)
      .values({ ...values, userId: user.id })
      .onConflictDoUpdate({
        target: cafes.userId,
        set: { ...values, updatedAt: new Date() },
      })
      .returning({ id: cafes.id });

    if (!saved) throw new Error("Cafe profile was not saved");

    //db success now delete the images that were replaced or removed
    const oldImageKeys = [
      logo !== undefined && existing?.logoUrl,
      coverImage !== undefined && existing?.coverImageUrl,
    ].filter((key): key is string => Boolean(key));
    await Promise.all(
      oldImageKeys.map((key) => deleteFromS3(bucketName, `uploads/${key}`)),
    );

    return NextResponse.json({ data: { id: saved.id } }, { status: 200 });
  } catch (error) {
    //nothing was saved, so remove the images copied by this request
    await Promise.all(
      newImageKeys.map((key) => deleteFromS3(bucketName, `uploads/${key}`)),
    );

    const { name } = error as { name?: string };
    if (name === "NoSuchKey") {
      return NextResponse.json(
        { message: "Selected image not found. Please select the image again" },
        { status: 400 },
      );
    }
    console.error("Unexpected error in profile PATCH:", error);
    return NextResponse.json(
      { message: "Could not save the profile. Please try again." },
      { status: 500 },
    );
  }
}
