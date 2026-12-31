import { onboardingSchema } from "@/app/onboarding/onboarding-schema";
import db from "@/db";
import { user } from "@/db/schema";
import { auth } from "@/lib/auth";
import { ApiResponse } from "@/types/api";
import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import z from "zod";

export async function POST(
  request: NextRequest,
): Promise<NextResponse<ApiResponse>> {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session || !session?.user) {
      return NextResponse.json(
        {
          message: "UNAUTHORIZED",
        },
        {
          status: 401,
        },
      );
    }

    if (session && session.user.onboardingCompleted) {
      return NextResponse.json(
        {
          message: "ONBOARDING_ALEADY_COMPLETE",
        },
        { status: 403 }, // 403 Forbidden
      );
    }

    const body = await request.json();
    const parsed = onboardingSchema.safeParse(body);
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

    const { username, businessType, referralSource } = parsed.data;
    const userId = session.user.id;

    await db.transaction(async (tx) => {
      await tx
        .update(user)
        .set({
          username: username,
          onboardingCompleted: true,
        })
        .where(eq(user.id, userId));
    });

    return NextResponse.json(
      {
        message: "ONBOARDING_COMPLETE",
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.error("Onboarding error:", error);
    // 3. FIX: Added `{ status: 500 }` so the frontend knows it failed
    return NextResponse.json(
      { message: "INTERNAL_SERVER_ERROR" },
      { status: 500 },
    );
  }
}
