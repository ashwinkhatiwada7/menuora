import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import path from "path";

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  const authRoutes = ["/login", "/signup"];
  const protectedRoutes = ["/admin", "/dashboard"];
  const adminRoute = ["/admin"];
  const onBoardingRoute = "/onboarding";
  const isOnBoardingRoute = pathname.startsWith("/onboarding");
  const isAuthRoute = authRoutes.some((route) => pathname.startsWith(route));
  const isProtectedRoute = protectedRoutes.some((route) =>
    pathname.startsWith(route),
  );
  const isAdminRoute = adminRoute.some((route) => pathname.startsWith(route));

  if (
    !isAdminRoute &&
    !isProtectedRoute &&
    !isAuthRoute &&
    !isOnBoardingRoute
  ) {
    return NextResponse.next();
  }

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if ((isProtectedRoute || isOnBoardingRoute) && !session) {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  if (session) {
    const isOnBoarded = Boolean(session.user.onboardingCompleted);
    const targetRoute = session.user.role === "admin" ? "/admin" : "/dashboard";

    if (isAuthRoute) {
      return NextResponse.redirect(
        new URL(isOnBoarded ? targetRoute : onBoardingRoute, request.url),
      );
    }

    if (!isOnBoarded && !isOnBoardingRoute) {
      return NextResponse.redirect(new URL(onBoardingRoute, request.url));
    }

    if (isOnBoarded && isOnBoardingRoute) {
      return NextResponse.redirect(new URL(targetRoute, request.url));
    }

    // 3. Enforce admin role on /admin routes
    if (isAdminRoute && session?.user.role !== "admin") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }
}

export const config = {
  matcher: [
    "/onboarding/:path*",
    "/dashboard/:path*",
    "/admin/:path*",
    "/login",
    "/signup",
    "/((?!api/auth|_next/static|_next/image|favicon.ico).*)",
  ],
};
