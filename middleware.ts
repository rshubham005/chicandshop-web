/**
 * Next.js Middleware
 * Handles route protection and authentication checks
 */
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  checkAuthenticationFromRequest,
  isProtectedRoute,
  isPublicRoute,
  getReturnUrl,
} from "@/lib/middleware/auth";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const searchParams = request.nextUrl.searchParams;

  // Get cookies from request
  const token = request.cookies.get("cnsSsnUserToken")?.value;
  const userCookie = request.cookies.get("cnsSsnUser")?.value;

  // Check authentication status
  const { isAuthenticated } = checkAuthenticationFromRequest(token, userCookie);

  // Handle protected routes
  if (isProtectedRoute(pathname)) {
    if (!isAuthenticated) {
      // Redirect to login with return URL
      const returnUrl = encodeURIComponent(pathname);
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("returnUrl", returnUrl);
      return NextResponse.redirect(loginUrl);
    }
  }

  // Handle public routes (redirect authenticated users away)
  if (isPublicRoute(pathname) && isAuthenticated) {
    // If user is authenticated and tries to access login/register, redirect to home
    const returnUrl = getReturnUrl(searchParams);
    if (returnUrl) {
      return NextResponse.redirect(new URL(returnUrl, request.url));
    }
    return NextResponse.redirect(new URL("/luxury/home", request.url));
  }

  // Continue with the request
  return NextResponse.next();
}

// Configure which routes the middleware should run on
export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - api routes
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public assets
     */
    "/((?!api|_next/static|_next/image|favicon.ico|assets).*)",
  ],
};

