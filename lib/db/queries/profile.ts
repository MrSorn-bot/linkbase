import 'server-only';

import { cacheLife, cacheTag } from 'next/cache';

import { profileTags } from '@/lib/db/cache-tags';
import { connectDB } from '@/lib/db/connect';
import { LinkModel } from '@/lib/db/models/link';
import { UserModel } from '@/lib/db/models/user';

export type PublicLink = { id: string; title: string; url: string };
export type PublicProfile = { handle: string; links: PublicLink[] };

/**
 * The public profile for /user/[handle] (data-fetching.md §4). The one read not scoped to the
 * session: anyone can view it, so it returns public fields only. Cached by handle, and
 * invalidated by `handle:` (claim/change) and `user:` (any link change) tags.
 * `null` is cached too; claiming that handle clears it.
 */
export async function getPublicProfile(handle: string): Promise<PublicProfile | null> {
  'use cache';
  cacheLife('hours');
  cacheTag(profileTags.handle(handle));

  await connectDB();
  const user = await UserModel.findOne({ handle }).select({ handle: 1 }).lean();
  if (!user?.handle) return null; // the page calls notFound()

  cacheTag(profileTags.user(String(user._id)));
  // Newest first, the same order as the dashboard. Visibility and manual order: TBD.
  const links = await LinkModel.find({ userId: user._id })
    .sort({ createdAt: -1 })
    .select({ title: 1, url: 1 })
    .lean();

  return {
    handle: user.handle,
    links: links.map((link) => ({ id: String(link._id), title: link.title, url: link.url })),
  };
}
