'use server';

import { updateTag } from 'next/cache';

import { requireUserId } from '@/lib/auth/session';
import { profileTags } from '@/lib/db/cache-tags';
import { connectDB } from '@/lib/db/connect';
import { LinkModel } from '@/lib/db/models/link';
import { checkRateLimit } from '@/lib/rate-limit/check-rate-limit';
import type { ActionResult } from '@/lib/types/action-result';
import { linkInputSchema, type LinkInput } from '@/lib/validation/link';
import { objectIdSchema } from '@/lib/validation/object-id';
import { validationFailure } from '@/lib/validation/result';

// Each action follows data-mutations.md §2: session → validate → scope → write → revalidate.
// updateTag(user) also re-renders /dashboard, so the list shows the change straight away.

const LINK_NOT_FOUND = 'Link not found';
const TOO_MANY_LINKS = 'Too many links created. Try again later.';

// security.md §3: link creation per user.
const CREATE_LIMIT = 30;
const CREATE_WINDOW_SECONDS = 60 * 60;

type LinkFormResult<TData> = ActionResult<TData, keyof LinkInput>;

export async function createLink(
  _prev: LinkFormResult<{ id: string }> | null,
  formData: FormData,
): Promise<LinkFormResult<{ id: string }>> {
  const userId = await requireUserId();

  const { allowed } = await checkRateLimit(`link:${userId}`, CREATE_LIMIT, CREATE_WINDOW_SECONDS);
  if (!allowed) return { ok: false, formError: TOO_MANY_LINKS };

  // Unknown keys (such as a client-sent userId) are stripped by the schema.
  const parsed = linkInputSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return validationFailure(parsed.error);

  await connectDB();
  const link = await LinkModel.create({ ...parsed.data, userId });

  updateTag(profileTags.user(userId));
  return { ok: true, data: { id: String(link._id) } };
}

export async function updateLink(
  _prev: LinkFormResult<void> | null,
  formData: FormData,
): Promise<LinkFormResult<void>> {
  const userId = await requireUserId();

  const id = objectIdSchema.safeParse(formData.get('id'));
  if (!id.success) return { ok: false, formError: LINK_NOT_FOUND };
  const parsed = linkInputSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return validationFailure(parsed.error);

  await connectDB();
  const { matchedCount } = await LinkModel.updateOne(
    { _id: id.data, userId },
    { $set: { title: parsed.data.title, url: parsed.data.url } },
    { runValidators: true },
  );
  // Stale, or someone else's: same answer either way.
  if (matchedCount === 0) return { ok: false, formError: LINK_NOT_FOUND };

  updateTag(profileTags.user(userId));
  return { ok: true, data: undefined };
}

/** Called from the row's confirm step with the link id; the id is still untrusted. */
export async function deleteLink(linkId: unknown): Promise<ActionResult> {
  const userId = await requireUserId();

  const id = objectIdSchema.safeParse(linkId);
  if (!id.success) return { ok: false, formError: LINK_NOT_FOUND };

  await connectDB();
  const { deletedCount } = await LinkModel.deleteOne({ _id: id.data, userId });
  if (deletedCount === 0) return { ok: false, formError: LINK_NOT_FOUND };

  updateTag(profileTags.user(userId));
  return { ok: true, data: undefined };
}
