# Plan: Public profile (`/user/[handle]`)

## Goal
Anyone, signed in or not, can open `/user/<handle>` and see that user's `@handle` and their links. Each link opens in a new tab. An unknown handle shows the not-found page.

## Context
- Design: artifact "@gabbasdev — Linkbase" (`project/Main.dc.html`). In scope, per the Q&A:
  - top row: wordmark plus a share-profile button;
  - ProfileHeader (avatar plus `@handle`);
  - ProfileLinkButtons, each with a share button;
  - the Report · Privacy footer;
  - the Join banner.
- **Out of scope:** bio and social icons (users have no such fields) and link icon tiles (links store no icon), so every link uses the plain layout.
- **Defaults** (the user said "build it" without answering):
  - links are listed newest first, the same as the dashboard;
  - the profile is cached with `cacheLife('hours')`;
  - an unknown handle gets `notFound()` inside the page, which serves the not-found UI with HTTP **200** plus `noindex`. With Cache Components the shell is already sent by then; a real 404 status would need a DB lookup in `proxy.ts`.
- **Today:**
  - `app/user/` doesn't exist.
  - The `Link` model, `profileTags` and `handleSchema` exist.
  - `createLink`/`updateLink`/`deleteLink` already call `updateTag(profileTags.user(userId))`.
  - `claimHandle` already invalidates the old and new `handle:` tags.

## Docs followed
- `routing.md` / `auth.md` §6:
  - public, read-only, outside the proxy matcher;
  - `app/user/[handle]/page.tsx` + `not-found.tsx`;
  - unknown handle → `notFound()`.
- `data-fetching.md` §4–5:
  - `getPublicProfile(handle)` in `lib/db/queries/profile.ts` with `use cache` + `cacheLife` + `cacheTag(handle:)`, then `cacheTag(user:)` after the lookup;
  - returns public fields only;
  - `params` is read inside `<Suspense>` and validated with `handleSchema` before the query.
- `database.md`: the one read not scoped to the session, found by `handle`, then links by that user's `_id`; never writes.
- `security.md` §4:
  - titles render as React text;
  - only stored (already validated) URLs go in `href`;
  - every outbound link gets `target="_blank" rel="noopener noreferrer"`, built into ProfileLinkButton.
- `architecture.md`:
  - Server Components by default;
  - only the copy buttons and the dismissible banner are Client Components;
  - files go in `components/profile/`.
- `ui.md` / `design-system.md`: ProfileHeader, ProfileLinkButton (plain layout, the share kebab is a **sibling** of the `<a>`), the Public profile layout, and IconButton.

## Files
| Action | Path | Purpose |
| --- | --- | --- |
| Create | `lib/db/queries/profile.ts` | `getPublicProfile(handle)`: `'use cache'`, `cacheLife('hours')`, `cacheTag(handle:)`. Runs `UserModel.findOne({ handle })`, then `cacheTag(user:<id>)` and `LinkModel.find({ userId }).sort({ createdAt: -1 })`. Returns `{ handle, links: { id, title, url }[] }` or `null`. |
| Create | `app/user/[handle]/page.tsx` | Page shell (gray-100, max-width 580px, top row, footer, banner). `ProfileContent` sits inside `<Suspense>`: it awaits `params`, runs `handleSchema.safeParse` (invalid → `notFound()`), then `getPublicProfile` (`null` → `notFound()`). `generateMetadata` sets the title to `@handle · Linkbase`. |
| Create | `app/user/[handle]/not-found.tsx` | A simple 404: wordmark, "This page doesn't exist", "The link may be broken, or the page may have been removed." and a primary "Go to Linkbase" button linking to `/` (the 404 design is TBD in `ui.md`). |
| Create | `components/profile/profile-header.tsx` | Avatar `lg` (96px) plus an `<h1>` with `@handle` (24px/800 display, tight tracking), centered, 16px gap. |
| Create | `components/profile/profile-link-button.tsx` | A wrapper `div` (relative) holding the `<a>` (min-height 60px, padding 16px 56px, white, radius-lg (16px), shadow-xs, 16px/700 centered; hover `scale(1.015)` + shadow-sm over 120ms; active `.99`; no motion under reduced-motion) and a sibling `CopyButton` pinned right (ghost, 44px, "Share <title>"). |
| Create | `components/profile/copy-button.tsx` | Client: an IconButton that copies `value` and swaps its icon to a green check for 2s. Its label changes to `copiedLabel`, and a `role="status"` sr-only line announces the copy. Used by the profile share (white) and the link share (ghost). |
| Create | `components/profile/share-profile-button.tsx` | Client: `CopyButton` with `${origin}/user/<handle>` ("Share this profile" / "Profile link copied"), the same URL the dashboard's Copy button uses. |
| Create | `components/profile/join-banner.tsx` | Client: a fixed-bottom 180px gradient (`pointer-events: none`) plus a white pill (52px, shadow-pop) linking `linkbase.to/<gray>yourname</gray>` → `/signup`, a dismiss IconButton, and the caption "Join <handle> on Linkbase". Dismissing hides it until the page reloads. |
| Edit | `docs/data-fetching.md`, `docs/ui.md`, `docs/routing.md` | Record: the profile cached for `hours` with links newest first; the 200 + noindex not-found behavior; which public-page regions are built (no bio, socials or icon tiles); and the not-found copy. |

## Steps
1. **Docs:** fetch live docs through Context7 (Next.js 16.5 `use cache`/`cacheTag`/`notFound`/`generateMetadata`, Mongoose 9). Read the bundled guides (`use-cache.md`, `not-found.md`, `dynamic-routes.md` "With Cache Components"). Apply `vercel-react-best-practices`.
2. **Data:** write `getPublicProfile` as in `data-fetching.md` §4, with no `visible` filter (the field doesn't exist yet).
3. **Components:** CopyButton, ShareProfileButton, ProfileHeader, ProfileLinkButton and JoinBanner, reusing `IconButton`, `Avatar`, `Button` and `Wordmark`.
4. **Page:**
   - The static shell renders first: the top row's wordmark links to `/`, and the footer and banner render too. The handle-dependent parts (share button, header, links, banner caption) sit inside `<Suspense>`.
   - **Footer:** Report · Privacy at 13px/500 gray-600. Those pages don't exist yet (see Open questions).
   - **Layout:** padding `16px 20px 200px`, 28px gap; the link list has a 16px gap.
5. **Not-found page:** add `not-found.tsx`.
6. **Docs:** update the three docs.
7. **Checks:** run `npx tsc --noEmit`, `npm run lint` and `npm run build`. The route should show as ◐ partial prerender.

## Open questions
- **Report and Privacy:** no such pages exist. The plan links them to `/report` and `/privacy`, which give the app's 404 until those pages are built.
- **Empty state:** a user with no links shows the header and no list. The design has no empty state, so nothing extra is planned.
- **Handle case:** a mixed-case URL (`/user/GabbasDev`) is lowercased by `handleSchema` and renders the same profile, with no redirect to the lowercase URL.

## QA Scenarios
- **Happy path:** User A (handle `qa-alice`) adds `First` → `https://example.com/1`, then `Second` → `https://youtube.com/@me`. A signed-out visitor opens `/user/qa-alice` → sees `@qa-alice`, then "Second" above "First". Each is an `<a>` with `target="_blank"` and `rel="noopener noreferrer"` pointing to the stored URL.
- **Auth boundary:** A signed-out visitor opens `/user/qa-alice` → the page renders with no redirect to `/login`. User B, signed in, sees only A's links on A's page, none of B's.
- **Validation:** Opening `/user/no-such-user` and `/user/a!` (invalid format) → shows "This page doesn't exist" with `<meta name="robots" content="noindex">`, and no profile content.
- **Edge case (live update):** A edits "First" to "Updated" and deletes "Second" on `/dashboard`, then reloads `/user/qa-alice` → shows only "Updated" (the cache is cleared by `updateTag`).
- **Edge case (share and banner):** Clicking "Share Updated" → its icon becomes a check and the clipboard holds `https://example.com/1`. "Share this profile" → the clipboard holds `<origin>/user/qa-alice`. The banner shows "Join qa-alice on Linkbase" and links to `/signup`; Dismiss hides it.

## Verification
- `npx tsc --noEmit`, `npm run lint`, `npm run build`.
- `write-tests`: nothing new qualifies (no new pure functions or schemas). Mention this when asked.
- `run-qa-suite` with the scenarios above against `linkbase-test`.
