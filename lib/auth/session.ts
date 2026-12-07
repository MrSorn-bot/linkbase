import 'server-only';

import { io } from 'next/cache';
import { cache } from 'react';

import { auth } from './index';

export type SessionUser = {
  id: string;
  email: string;
};

/**
 * The signed-in user, or null. Narrow on purpose: only what the UI needs.
 * Wrapped in React.cache so the header and the page share one session read per request.
 * Reads cookies, so callers must sit inside <Suspense> (cacheComponents).
 */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  // auth() calls crypto.getRandomValues() synchronously. With partialPrefetching, cookies can
  // resolve during a runtime prerender, so keep the session read out of every prerender.
  await io();
  const session = await auth();
  const id = session?.user?.id;
  const email = session?.user?.email;
  if (!id || !email) return null;
  return { id, email };
});

/** The identity check every Server Action starts with (auth.md §5). */
export async function requireUserId(): Promise<string> {
  const user = await getSessionUser();
  if (!user) throw new Error('Unauthorized');
  return user.id;
}
