import 'server-only';

import { io } from 'next/cache';
import { redirect } from 'next/navigation';
import { cache } from 'react';

import { connectDB } from '@/lib/db/connect';
import { UserModel } from '@/lib/db/models/user';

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

export type OnboardedUser = SessionUser & { handle: string };

/**
 * The gate for every signed-in page except /onboarding: no session → /login, no handle yet →
 * /onboarding. Reads the handle from MongoDB (the JWT doesn't carry it), scoped to the
 * session's own user id. Callers must sit inside <Suspense>.
 */
export const requireOnboardedUser = cache(
  async (callbackPath: string): Promise<OnboardedUser> => {
    const user = await getSessionUser();
    if (!user) redirect(`/login?callbackUrl=${encodeURIComponent(callbackPath)}`);

    await connectDB();
    const doc = await UserModel.findOne({ _id: user.id }).select({ handle: 1 }).lean();
    if (!doc?.handle) redirect('/onboarding');
    return { ...user, handle: doc.handle };
  },
);

/** The identity check every Server Action starts with (auth.md §5). */
export async function requireUserId(): Promise<string> {
  const user = await getSessionUser();
  if (!user) throw new Error('Unauthorized');
  return user.id;
}
