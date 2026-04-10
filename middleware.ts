import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

/**
 * Middleware for route protection
 * 
 * Protects /dashboard and other authenticated routes
 * Redirects to /signin if not authenticated
 */

export function middleware(request: NextRequest) {
  const token = request.cookies.get('token')?.value;
  const pathname = request.nextUrl.pathname;

  // Protected routes that require authentication
  const protectedRoutes = ['/dashboard', '/test'];
  const isProtectedRoute = protectedRoutes.some((route) => pathname.startsWith(route));

  if (isProtectedRoute && !token) {
    // Redirect to sign in if accessing protected route without token
    return NextResponse.redirect(new URL('/signin', request.url));
  }

  if ((pathname === '/signin' || pathname === '/signup') && token) {
    // Redirect authenticated users away from auth pages
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
