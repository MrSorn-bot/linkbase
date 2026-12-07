import 'server-only';

import { requireUserId } from '@/lib/auth/session';
import { connectDB } from '@/lib/db/connect';
import { LinkModel } from '@/lib/db/models/link';

export type MyLink = { id: string; title: string; url: string };

/** The signed-in user's links, newest first. Private: uncached, scoped by user id. */
export async function getMyLinks(): Promise<MyLink[]> {
  const userId = await requireUserId();
  await connectDB();
  const links = await LinkModel.find({ userId })
    .sort({ createdAt: -1 })
    .select({ title: 1, url: 1 })
    .lean();
  return links.map((link) => ({ id: String(link._id), title: link.title, url: link.url }));
}
