import "server-only";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import db from "@/db";
import { cafes } from "@/db/schema";
import type { CafeProfile } from "@/types/cafe-types";
import { requireUserId } from "@/utils/reuqireUserId";

export async function getProfileForCurrentUser(): Promise<{
  ownerName: string;
  cafe: CafeProfile | null; // null until the profile is saved for the first time
}> {
  const user = await requireUserId();
  if (!user) redirect("/login");

  const [cafe] = await db
    .select({
      description: cafes.description,
      tagline: cafes.tagline,
      logoUrl: cafes.logoUrl,
      coverImageUrl: cafes.coverImageUrl,
      phone: cafes.phone,
      province: cafes.provice,
      district: cafes.district,
      city: cafes.city,
      address: cafes.address,
      staffCount: cafes.staffCount,
      website: cafes.website,
      socials: cafes.socials,
    })
    .from(cafes)
    .where(eq(cafes.userId, user.id))
    .limit(1);

  return { ownerName: user.name, cafe: cafe ?? null };
}
