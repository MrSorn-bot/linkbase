# Linkbase — Data Mutations

How data is written: every write is a Server Action, and every Server Action follows the same five steps. This is the recipe. The rules behind each step are in `auth.md` (session), `errors-and-validation.md` (Zod and results), `database.md` (scoping) and `data-fetching.md` (cache tags). Anything not decided yet is marked **TBD**.

---

## 1. Writes go through Server Actions only

- Every create, update, delete and reorder is a **Server Action**.
- **No API routes for writes.** `app/api/` is only for webhooks and third-party callbacks (`routing.md` §6). The one exception is a verified webhook that writes on behalf of a user it identified from the signed payload.
- Actions are verb-first (`createLink`, `updateLink`, `deleteLink`, `reorderLinks`, `claimHandle`, `updateProfile`).
- Put actions in files that start with `'use server'`, where every export is an `async` function. They live in `lib/<feature>/actions.ts` (`lib/auth/actions.ts`, `lib/handle/actions.ts`, `lib/links/actions.ts`).

## 2. The five steps, in this order

| # | Step | Code | On failure |
|---|---|---|---|
| 1 | **Check the session** | `const userId = await requireUserId()` | Throws: unexpected, because the proxy should have redirected (`auth.md` §5) |
| 2 | **Validate input** with the matching Zod schema | `schema.safeParse(...)` | **Return** `validationFailure(error)` |
| 3 | **Scope to the signed-in user** | `userId` in every filter, and set by the server on create | No match → **return** `formError: 'Link not found'` |
| 4 | **Write** to the database | `connectDB()` + Mongoose | Expected conflict (duplicate handle) → **return**; anything else → log and **throw** |
| 5 | **Revalidate** the affected pages | `updateTag` / `revalidateTag` / `revalidatePath` (§4) | — |

Then **return** `{ ok: true, data }`.

Never reorder the steps. In particular, don't validate or touch the database before the session check, and don't revalidate before the write succeeds.

## 3. Typed result

Every action returns `ActionResult` (`lib/types/action-result.ts`, defined in `errors-and-validation.md` §3):

```ts
type ActionResult<TData = void, TField extends string = string> =
  | { ok: true; data: TData }                                                          // success, with data
  | { ok: false; fieldErrors?: Partial<Record<TField, string[]>>; formError?: string }; // expected failure
```

- **Success** returns the data the UI needs next, for example the new link's id. Use `void` when there's nothing to return.
- **Expected failures** are **returned**, never thrown: invalid input, a document that isn't found or isn't theirs, a handle that's taken.
- **Unexpected failures** (database down, bugs) are **thrown** and reach `error.tsx` (`errors-and-validation.md` §4).

## 4. Revalidation

| Situation | Call | Why |
|---|---|---|
| Public data changed (links, profile, handle) | `updateTag(profileTags.user(userId))`, and on a handle change also the old and new `profileTags.handle(...)` | Expires the tag **immediately**, so the owner sees their change, and re-renders the current route |
| Background refresh is enough (a slight delay is OK) | `revalidateTag(tag, 'max')` | Stale-while-revalidate |
| No tag covers the page | `revalidatePath(path)` | Last resort. It clears more than needed |
| Only private, uncached data changed | `refresh()` | Re-renders the current route without touching caches |

**Why `updateTag` rather than `revalidateTag` in actions:** in Next.js 16, `updateTag(tag)` is the Server-Action form of `revalidateTag(tag, { expire: 0 })`. The bundled docs say to use `updateTag` in Server Actions and keep `revalidateTag` for Route Handlers or background refreshes. The one-argument `revalidateTag(tag)` is deprecated. Tag names come from `lib/db/cache-tags.ts` (`data-fetching.md` §5).

## 5. Template

```ts
'use server';

import { updateTag } from 'next/cache';

import { requireUserId } from '@/lib/auth/session';
import { profileTags } from '@/lib/db/cache-tags';
import { connectDB } from '@/lib/db/connect';
import { LinkModel } from '@/lib/db/models/link';
import type { ActionResult } from '@/lib/types/action-result';
import { linkInputSchema, type LinkInput } from '@/lib/validation/link';
import { validationFailure } from '@/lib/validation/result';

export async function createLink(
  _prev: ActionResult<{ id: string }, keyof LinkInput> | null,
  formData: FormData,
): Promise<ActionResult<{ id: string }, keyof LinkInput>> {
  // 1. Session
  const userId = await requireUserId();

  // 2. Validate (unknown keys such as a client-sent userId are stripped)
  const parsed = linkInputSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return validationFailure(parsed.error);

  // 3 + 4. Scope and write: the server sets userId
  await connectDB();
  const link = await LinkModel.create({ ...parsed.data, userId });

  // 5. Revalidate
  updateTag(profileTags.user(userId));

  return { ok: true, data: { id: String(link._id) } };
}
```

### Per operation

| Action | Step 3 (scope) | Step 4 (write) | "Not found" result |
|---|---|---|---|
| `createLink` | `userId` from the session, set on the document | `create({ ...data, userId })` | — |
| `updateLink` | `{ _id: id, userId }` | `updateOne(filter, { $set: data }, { runValidators: true })` | `matchedCount === 0` |
| `deleteLink` | `{ _id: id, userId }` | `deleteOne(filter)` | `deletedCount === 0` |
| `reorderLinks` | `userId` in **every** operation's filter | `bulkWrite(ids.map((id, i) => ({ updateOne: { filter: { _id: id, userId }, update: { $set: { order: i } } } })))` | `matchedCount < ids.length` |
| `claimHandle` / `updateProfile` | `{ _id: userId }` on the User | `updateOne` + catch duplicate key `11000` → `fieldErrors.handle` | — |

- `claimHandle` (`lib/handle/actions.ts`) also handles a change: it skips the write when the handle is unchanged, invalidates `user:`, the new `handle:` and the old `handle:` tags, then redirects to `/onboarding?claimed=1`.
- `createLink`, `updateLink` and `deleteLink` live in `lib/links/actions.ts`. `deleteLink(linkId)` takes the id directly (the row's confirm step calls it in a transition), not `FormData`; it still validates the id with `objectIdSchema`.
- `checkHandleAvailability` (same file as `claimHandle`) is the one **read-only** action: the onboarding form calls it while the user types, because a Server Component can't answer per keystroke. It still starts with `requireUserId()` and validates with `handleSchema`, and it never writes.
- Validate ids with `objectIdSchema` in step 2, and arrays (such as `reorderLinks`' ids) with `z.array(objectIdSchema)`.
- `$set` only the parsed fields. Never spread raw `formData` into an update.
- Multi-document atomicity (transactions): **TBD**. `reorderLinks` as written can partly apply if it fails midway.

## 6. Calling actions from the UI

- **Forms:** `useActionState(action, null)` with signature `(prevState, formData)`. Show `fieldErrors` under each field (`errors-and-validation.md` §3).
- **Non-form calls** (drag-to-reorder, toggles): call the action with plain arguments, `reorderLinks(ids)`. The arguments are still **untrusted** and still go through steps 1–5. Check the returned `ok` in the component.
- Optimistic UI (`useOptimistic`) for reorder and toggles: **TBD**.

## 7. TBD

| Item | Status |
|---|---|
| Folder for action files | Decided: `lib/<feature>/actions.ts` |
| Transactions for multi-document writes | TBD |
| Optimistic updates | TBD |
| Rate limiting on writes | `createLink` is limited (`security.md` §3), between steps 1 and 2. Other actions: TBD |
