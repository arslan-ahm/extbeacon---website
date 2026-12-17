import { type NextRequest, NextResponse } from 'next/server';

/** Matches SESSION_COOKIE in src/lib/admin/session.ts (kept literal: proxy stays tiny). */
const SESSION_COOKIE = 'supervise_session';

/**
 * Keeps /supervise out of sight: every admin route except the login page needs a session
 * cookie, and nothing under it is indexed. Each admin page still verifies the signature
 * itself, so a forged cookie gets nowhere even if this check is passed.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname !== '/supervise' && !request.cookies.has(SESSION_COOKIE)) {
    const url = new URL('/supervise', request.url);
    return NextResponse.redirect(url);
  }

  const response = NextResponse.next();
  response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return response;
}

export const config = {
  matcher: ['/supervise', '/supervise/:path*'],
};
