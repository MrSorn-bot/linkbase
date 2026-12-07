import 'server-only';

import { requireUserId } from '@/lib/auth/session';
import { connectDB } from '@/lib/db/connect';
import { UserModel } from '@/lib/db/models/user';

// Private reads: uncached, scoped by the signed-in user's id (data-fetching.md §3).

/** The signed-in user's handle, or null until they've picked one at onboarding. */
export async function getMyHandle(): Promise<string | null> {
  const userId = await requireUserId();
  await connectDB();
  const user = await UserModel.findOne({ _id: userId }).select({ handle: 1 }).lean();
  return user?.handle ?? null;
}

/**
 * Which of these handles belong to someone other than the signed-in user. Their own
 * handle never counts as taken, so they can re-pick it.
 */
export async function findTakenHandles(handles: string[]): Promise<Set<string>> {
  if (handles.length === 0) return new Set();
  const userId = await requireUserId();
  await connectDB();
  const users = await UserModel.find({ handle: { $in: handles }, _id: { $ne: userId } })
    .select({ handle: 1 })
    .lean();
  return new Set(users.flatMap((user) => (user.handle ? [user.handle] : [])));
}
