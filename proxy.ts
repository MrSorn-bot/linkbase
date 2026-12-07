import NextAuth from 'next-auth';

import { authConfig } from '@/lib/auth/config';

// First layer only (auth.md §4): an optimistic redirect for signed-out visitors.
// Pages and Server Actions still check the session themselves.
const { auth } = NextAuth(authConfig);

export const proxy = auth((req) => {
  if (!req.auth) {
    const url = new URL('/login', req.nextUrl.origin);
    url.searchParams.set('callbackUrl', `${req.nextUrl.pathname}${req.nextUrl.search}`);
    return Response.redirect(url);
  }
});

export const config = {
  // Every URL served by app/(dashboard)/*. Keep in sync with the folder (routing.md §3).
  matcher: ['/dashboard/:path*', '/onboarding'],
};
