import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isProtectedRoute = createRouteMatcher([
  "/dashboard(.*)",
  "/courses(.*)",
  "/admin(.*)",
]);

const isAdminRoute = createRouteMatcher([
  "/admin(.*)",
]);

export default clerkMiddleware((auth, req) => {
  // If route is protected, enforce sign-in
  if (isProtectedRoute(req)) {
    auth().protect();
  }

  // If route is admin, enforce admin role in Clerk metadata
  if (isAdminRoute(req)) {
    const sessionClaims = auth().sessionClaims;
    const role = sessionClaims?.metadata?.role;
    if (role !== "admin") {
      const url = new URL("/dashboard", req.url);
      return NextResponse.redirect(url);
    }
  }
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    '/((?!_next|[^?]*\\.(?:html|css|js|gif|svg|png|webp|jpg|jpeg|webp|txt|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
};
