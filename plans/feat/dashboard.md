# Plan: Dashboard links (add, edit, delete)

## Goal
On `/dashboard`, a signed-in user with a handle can add a link (title + URL) through a dialog, edit it inline on its row, and delete it after confirming. Every change is saved scoped to that user and shows in the list straight away. The top row shows their `linkbase.to/<handle>` URL with a Copy button.

## Context
- Design: artifact "Linkbase dashboard" (`project/Main.dc.html`). In scope, per the Q&A:
  - **Top row:** wordmark · URL pill with Copy · account menu.
  - **Content card:** H1 "Content", identity row (avatar + `@handle`), "Add link" button, empty state, LinkRow list (view / editing / confirm-delete states), Add-link dialog.
- **Left for later:** promo bar, Share, side rail, Shop tab, bio, per-link visibility toggle, click counts, footer toggle, live preview.
- **Today:** `/dashboard` is a placeholder card gated by `requireOnboardedUser()`. There is no Link model, `linkInputSchema` or link queries yet (`database.md`, `errors-and-validation.md` and `data-fetching.md` only sketch them).
- **Decisions:** link creation is limited to 30 per hour per user; each row's second line shows the domain only.

## Docs followed
- `architecture.md`: the page is a Server Component; Client Components only for the dialog, the inline edit and delete confirm, and Copy; files go in `components/dashboard/`; actions are verb-first (`createLink`, `updateLink`, `deleteLink`).
- `database.md`: a Link model with `userId`, `strict` + `strictQuery: 'throw'` + timestamps; every query is filtered `{ _id, userId }`; no `findById*`; ids validated with `objectIdSchema` first.
- `data-mutations.md` / `errors-and-validation.md`: the five steps, a typed `ActionResult`, `validationFailure()`, and "Link not found" when a scoped query matches nothing; `$set` only the parsed fields.
- `data-fetching.md`: `getMyLinks()` uncached, taking the user id from `requireUserId()` inside; plain DTOs to the client; `updateTag(profileTags.user(userId))` after each write. That tag re-renders `/dashboard`, so the list updates without client fetching.
- `security.md`: the `createLink` rate limit sits right after `requireUserId()`, before validation (`checkRateLimit`); URLs must be `http(s)` only; titles and URLs render as React text.
- `ui.md` / `design-system.md`: LinkRow, Add-link dialog, IconButton, Card, Button and Input specs; berry for Delete; empty-state copy.

## Files
| Action | Path | Purpose |
| --- | --- | --- |
| Create | `lib/db/models/link.ts` | `userId` (ObjectId, required), `title` (required, trim, maxlength 100), `url` (required, trim); index `{ userId: 1, createdAt: -1 }` for the newest-first list. |
| Create | `lib/validation/link.ts` | `linkInputSchema`: title trim → "Enter a title" / max 100 → "Keep the title to 100 characters or fewer"; URL trim → "Enter a URL" → `z.url({ protocol: /^https?$/ })` → "Enter a valid http or https URL" (copy from the design). |
| Create | `lib/validation/object-id.ts` | `objectIdSchema` (as in `errors-and-validation.md` §2). |
| Create | `lib/links/format.ts` | Pure `linkDomain(url)`: hostname without `www.` (row meta). |
| Create | `lib/db/queries/links.ts` | `getMyLinks()`: `requireUserId()` → `find({ userId }).sort({ createdAt: -1 })` → `{ id, title, url }[]`. |
| Create | `lib/links/actions.ts` | `'use server'`: `createLink`, `updateLink`, `deleteLink` (Steps §2). |
| Create | `components/ui/icon-button.tsx` | IconButton per `ui.md` (`soft`/`solid`/`white`/`ghost`, `sm`/`md`/`lg`, required `label` → `aria-label`). |
| Create | `components/dashboard/copy-url-badge.tsx` | Client: white Badge `linkbase.to/<handle>` + Copy button ("Copy" → "Copied"). |
| Create | `components/dashboard/add-link-dialog.tsx` | Client: "Add link" button plus a native `<dialog>` (`showModal`, so focus trap and Escape are built in). Focus goes back to the button on close. `useActionState(createLink)`; closes and resets on success. |
| Create | `components/dashboard/link-list.tsx` | Client: the list, or the empty state; tracks which row is editing or confirming (one at a time). |
| Create | `components/dashboard/link-row.tsx` | Client: view (thumb, title, domain, Edit and Delete IconButtons), editing (Title/URL Inputs, Cancel/Save, `useActionState(updateLink)`) and confirm ("Delete **Title**? This can't be undone.", Cancel/Delete). |
| Edit | `app/(dashboard)/dashboard/page.tsx` | Replace the placeholder: header (wordmark · CopyUrlBadge · UserMenu) and the Content card (identity row, AddLinkDialog, LinkList), with the data part inside `<Suspense>`. |
| Edit | `docs/database.md`, `docs/security.md`, `docs/errors-and-validation.md`, `docs/ui.md`, `docs/data-mutations.md` | Record the decisions: Link fields and index, the 30/hour limit, link copy and limits, which dashboard regions are built (domain-only meta, native dialog), and the action file `lib/links/actions.ts`. |

## Steps
1. **Data:**
   - Create the Link model, `objectIdSchema`, `linkInputSchema`, `linkDomain` and `getMyLinks()`.
2. **Actions** (`lib/links/actions.ts`), in the `data-mutations.md` order:
   - **`createLink`:** `requireUserId` → `checkRateLimit('link:<userId>', 30, 3600)`; if over, return `formError: 'Too many links created. Try again later.'` → `linkInputSchema` → `LinkModel.create({ ...data, userId })` → `updateTag(profileTags.user(userId))` → `{ ok: true, data: { id } }`.
   - **`updateLink`:** `requireUserId` → `objectIdSchema` on `id` (bad id → "Link not found") → `linkInputSchema` → `updateOne({ _id: id, userId }, { $set: data }, { runValidators: true })`; `matchedCount === 0` → "Link not found" → `updateTag` → ok.
   - **`deleteLink`:** `requireUserId` → `objectIdSchema` → `deleteOne({ _id: id, userId })`; `deletedCount === 0` → "Link not found" → `updateTag` → ok.
3. **UI primitives:** create IconButton per `ui.md`. Reuse `Button`, `Input`, `Card`, `Avatar`, `Badge` and `UserMenu`.
4. **Dashboard page:**
   - `requireOnboardedUser('/dashboard')` and `getMyLinks()` run in parallel inside `<Suspense>`. They pass `handle` and `links` as props.
   - **Layout:** gray-100 page, Card max 640px, padding `clamp(18px,3vw,28px)`, gap 20px.
5. **Client behavior:**
   - **Add dialog:**
     - **Panel:** max 440px, radius-xl, shadow-pop, overlay `rgba(0,0,0,.45)` via `::backdrop`.
     - **Fields:** inline berry errors from `fieldErrors`, and `formError` above the fields.
     - **On success:** the dialog closes and the new link appears at the top (re-rendered by `updateTag`).
   - **Edit:** Edit turns the row into the form with the current values. Cancel restores the row; Save success returns to view mode. A field error stays in edit mode.
   - **Delete:** Delete shows the confirm in the row. Cancel goes back; confirming calls `deleteLink(id)`.
   - **Errors:** a not-found error shows inline in the row.
6. **Docs:** update the five docs listed above.
7. **Before coding:** fetch live docs through Context7 (Next.js 16.5, Mongoose 9, Zod 4 `z.url`), read the bundled Next guides and apply `vercel-react-best-practices`. **After:** run `npx tsc --noEmit` and `npm run lint`.

## Open questions
- **The URL the Copy button copies** is TBD: the docs have no canonical public domain. The plan copies the working profile URL (`<current origin>/user/<handle>`) while the pill shows `linkbase.to/<handle>` as in the design.
- **No maximum URL length** is planned (the docs and the request set none). Next.js's Server Action body limit still applies.
- **Announcing list changes to screen readers** (`ui.md` a11y TBD) is not in this plan.

## QA Scenarios
- **Happy path:** An onboarded user opens `/dashboard` → sees "linkbase.to/<handle>" with Copy, "Content", `@handle` and "No links yet. Add your first one to show it on your page." They click "Add link" and enter `My YouTube` / `https://youtube.com/@me` → the dialog closes and a row "My YouTube · youtube.com" appears at the top. In the DB, `links` has it with this user's `userId`.
- **Auth boundary:** A signed-out visitor opens `/dashboard` → `/login?callbackUrl=%2Fdashboard`. User B forces `updateLink` / `deleteLink` with user A's link id → "Link not found", and A's link is unchanged in the DB.
- **Validation:** Submit the dialog empty → "Enter a title" and "Enter a URL". `Docs` + `javascript:alert(1)` (and `ftp://example.com`) → "Enter a valid http or https URL". The dialog stays open and no link is saved.
- **Edge case (edit):** Click Edit on "My YouTube", clear the title → "Enter a title". Enter `Channel` / `http://example.com` and Save → the row shows "Channel · example.com" and the DB is updated. Cancel on another edit restores the original values.
- **Edge case (delete):** Click Delete → "Delete **Channel**? This can't be undone." Cancel → the row is back. Delete → the row is removed, the empty state returns, and the DB has no links for the user.
- **Edge case (limit and order):** Add 3 links → newest first. After 30 creations within an hour, the 31st → "Too many links created. Try again later." in the dialog, and nothing is saved.

## Verification
- `npx tsc --noEmit`, `npm run lint`, `npm run build`.
- `write-tests` for `linkInputSchema`, `objectIdSchema` and `linkDomain`, then `npm run test`.
- `run-qa-suite` with the scenarios above against `linkbase-test`.
