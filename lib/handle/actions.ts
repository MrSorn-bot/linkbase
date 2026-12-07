'use server';

import { updateTag } from 'next/cache';
import { redirect } from 'next/navigation';

import { requireUserId } from '@/lib/auth/session';
import { profileTags } from '@/lib/db/cache-tags';
import { connectDB } from '@/lib/db/connect';
import { UserModel } from '@/lib/db/models/user';
import type { ActionResult } from '@/lib/types/action-result';
import { HANDLE_TAKEN, claimHandleSchema, handleSchema, type ClaimHandleInput } from '@/lib/validation/handle';
import { validationFailure } from '@/lib/validation/result';

// The onboarding page shows "You're all set" for this param instead of forwarding a user who
// has a handle to /dashboard. updateTag re-renders the calling route, so without it the page
// would redirect before the success state could show.
const CLAIMED_PATH = '/onboarding?claimed=1';

function isDuplicateKeyError(err: unknown): boolean {
  return typeof err === 'object' && err !== null && 'code' in err && err.code === 11000;
}

/** Sets (or changes) the signed-in user's handle. Steps from data-mutations.md §2. */
export async function claimHandle(
  _prev: ActionResult<void, keyof ClaimHandleInput> | null,
  formData: FormData,
): Promise<ActionResult<void, keyof ClaimHandleInput>> {
  const userId = await requireUserId();

  const parsed = claimHandleSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return validationFailure(parsed.error);
  const { handle } = parsed.data;

  await connectDB();
  const [current, takenByOther] = await Promise.all([
    UserModel.findOne({ _id: userId }).select({ handle: 1 }).lean(),
    UserModel.exists({ handle, _id: { $ne: userId } }),
  ]);
  if (!current) throw new Error('claimHandle: signed-in user not found');
  if (takenByOther) return { ok: false, fieldErrors: { handle: [HANDLE_TAKEN] } };

  const oldHandle = current.handle ?? null;
  if (oldHandle !== handle) {
    try {
      await UserModel.updateOne({ _id: userId }, { $set: { handle } }, { runValidators: true });
    } catch (err) {
      // Two users claiming the same handle at the same moment: the unique index decides.
      if (isDuplicateKeyError(err)) return { ok: false, fieldErrors: { handle: [HANDLE_TAKEN] } };
      console.error({ where: 'claimHandle', userId, handle, error: err });
      throw new Error('claimHandle failed', { cause: err });
    }

    updateTag(profileTags.user(userId));
    updateTag(profileTags.handle(handle));
    if (oldHandle) updateTag(profileTags.handle(oldHandle));
  }

  redirect(CLAIMED_PATH);
}

/**
 * Live check for the onboarding form while the user types. Read-only: it never writes, and
 * claimHandle checks again on submit. The user's own handle counts as available.
 */
export async function checkHandleAvailability(
  value: string,
): Promise<ActionResult<{ handle: string; available: boolean }, 'handle'>> {
  const userId = await requireUserId();

  const parsed = handleSchema.safeParse(value);
  if (!parsed.success) {
    return { ok: false, fieldErrors: { handle: parsed.error.issues.map((issue) => issue.message) } };
  }
  const handle = parsed.data;

  await connectDB();
  const takenByOther = await UserModel.exists({ handle, _id: { $ne: userId } });
  return { ok: true, data: { handle, available: !takenByOther } };
}
