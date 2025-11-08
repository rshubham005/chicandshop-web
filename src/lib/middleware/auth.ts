/**
 * Auth Middleware Helper
 * Provides authentication checking and route protection utilities
 */
import { jwtDecode } from "jwt-decode";

export interface AuthMiddlewareResult {
  isAuthenticated: boolean;
  user: any | null;
  token: string | null;
}

/**
 * Check if user is authenticated by checking token in cookies
 * Note: This function is designed to work in Next.js middleware/server context
 * Token and userCookie should be extracted from request.cookies in middleware
 */
export function checkAuthenticationFromRequest(
  token?: string,
  userCookie?: string
): AuthMiddlewareResult {
  if (!token || !userCookie) {
    return {
      isAuthenticated: false,
      user: null,
      token: null,
    };
  }

  try {
    const decodedToken: any = jwtDecode(token);
    const currentTime = Math.floor(Date.now() / 1000);

    // Check if token is expired (with 1 second buffer)
    if (decodedToken.exp < currentTime + 1) {
      return {
        isAuthenticated: false,
        user: null,
        token: null,
      };
    }

    // Parse user from cookie
    let user = null;
    try {
      user = typeof userCookie === "string" ? JSON.parse(userCookie) : userCookie;
    } catch (e) {
      console.error("Failed to parse user cookie:", e);
    }

    return {
      isAuthenticated: true,
      user: { ...user, token },
      token,
    };
  } catch (error) {
    console.error("Token decode error:", error);
    return {
      isAuthenticated: false,
      user: null,
      token: null,
    };
  }
}

/**
 * Check if a route requires authentication
 */
export function isProtectedRoute(pathname: string): boolean {
  const protectedRoutes = [
    "/luxury/order",
    "/luxury/my",
    "/luxury/shop/favorite-list",
    "/luxury/bags",
    "/luxury/account",
    "/luxury/address",
  ];

  return protectedRoutes.some((route) => pathname.startsWith(route));
}

/**
 * Check if a route is public (should not be accessed when authenticated)
 */
export function isPublicRoute(pathname: string): boolean {
  const publicRoutes = ["/login", "/register"];

  return publicRoutes.some((route) => pathname === route || pathname.startsWith(route));
}

/**
 * Get return URL from query params
 */
export function getReturnUrl(searchParams: URLSearchParams | null): string | null {
  if (!searchParams) return null;

  const returnUrl = searchParams.get("returnUrl");
  if (returnUrl) {
    return decodeURIComponent(returnUrl);
  }

  return null;
}

