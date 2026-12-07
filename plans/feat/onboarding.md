# Plan: Onboarding (pick your username)

## Goal
Right after sign-up, the user lands on `/onboarding`, picks a unique username (3–30 chars, `[a-z0-9_-]`, lowercased) with live checking, sees "You're all set", and goes to `/dashboard`. Until a username is set, every signed-in page sends them back to `/onboarding`; once set, `/onboarding` sends them to `/dashboard`. The username is `User.handle`, which `/user/[handle]` will look up.

## Context
- Design: artifact "Linkbase Welcome Page" (`project/Main.dc.html`). Left: white card with an "Account created" badge, H1 "Welcome to Linkbase!", helper copy, a Username input with a `linkbase.to/` prefix, live messages, a full-width Continue button and "Try one of these" chips. Success state: green check, "You're all set", "Go to dashboard", "Change username". Right (below the card on small screens): URL pill plus a phone preview with `@handle` and 3 dashed link slots. Top bar: wordmark, then the email and an avatar.
- Already in place: `User.handle` (lowercase, trim, 3–30, regex) and a **partial unique index** `{ handle: 1 }` covering only string handles (`lib/db/models/user.ts`). That index serves both the uniqueness check and the `/user/[handle]` lookup, so **no model change is needed**.
- Decisions from Q&A: the gate is a server check in each page (no JWT flag); show the success state first; suggestions come from the email's local part; no reserved list.

## Docs followed
- `architecture.md`: Server Components by default; the client boundary only for live validation and the preview; kebab-case files; verb-first actions (`claimHandle`).
- `database.md`: every query scoped `{ _id: userId }`; the existing partial unique index; `strictQuery: 'throw'`.
- `auth.md`: the proxy only redirects signed-out visitors (no DB call); each page checks the session plus the handle itself; never gate in a layout.
- `routing.md`: `/onboarding` placed in `(dashboard)` (it needs a signed-in user); the proxy matcher lists URLs.
- `data-mutations.md` / `errors-and-validation.md`: the five steps; `ActionResult`; a taken handle is an expected error (pre-check plus catching `11000`); `updateTag` for handle claimed or changed.
- `data-fetching.md`: private reads uncached and scoped by user id in `lib/db/queries/`; tags from `lib/db/cache-tags.ts`.
- `ui.md` / `design-system.md`: Welcome/onboarding layout, Input states (including Valid in kale with a check icon), Badge spec, tokens (`green-bright`, `green-ink`, `kale`, `berry`, `shadow-card`, `shadow-float`).

## Files
| Action | Path | Purpose |
| --- | --- | --- |
| Create | `lib/validation/handle.ts` | `handleSchema` (trim → lowercase → 3–30 → regex) plus `claimHandleSchema`; messages from the design: "Use only lowercase letters, numbers, - and _", "At least 3 characters", "At most 30 characters". Client-safe. |
| Create | `lib/handle/suggest-handles.ts` | Pure `suggestHandleCandidates(email)`: local part → strip `+tag` → sanitize to `[a-z0-9_-]` → candidates `base`, `base-links`, `base_1`, `base-2`, …, each kept only if `handleSchema` passes. |
| Create | `lib/handle/actions.ts` | `'use server'`: `claimHandle` (form action) and `checkHandleAvailability(handle)` (live check, read-only). Both start with `requireUserId()`. |
| Create | `lib/db/queries/user.ts` | `getUserHandle(userId)` and `findTakenHandles(handles, exceptUserId)`, uncached and scoped. |
| Create | `lib/db/cache-tags.ts` | `profileTags.user()` / `.handle()` (as in `data-fetching.md` §5). |
| Create | `app/(dashboard)/onboarding/page.tsx` | Gate plus layout: header (wordmark · email · `UserMenu`), card, preview; computes suggestions on the server. |
| Create | `components/onboarding/onboarding-flow.tsx` | Client: handle state shared by the form and the preview; form ↔ success state. |
| Create | `components/onboarding/handle-form.tsx` | Client: Input with prefix, lowercasing, live format check plus a debounced (300ms) availability check, Continue, chips. `useActionState(claimHandle)`. |
| Create | `components/onboarding/handle-preview.tsx` | URL pill plus phone preview (`@handle`, `Avatar` md, 3 dashed slots, "Your links will show here"). |
| Create | `components/ui/badge.tsx` | Badge per `ui.md` (`white`/`dark`/`green`/`soft`, `sm`/`md`). |
| Edit | `components/ui/input.tsx` | Add a `success` message (kale with a check icon), an alert icon on `error`, and `aria-live="polite"` on the message. Additive; login and signup unchanged. |
| Edit | `lib/auth/session.ts` | Add `requireOnboardedUser()`: no session → `/login`; no handle → `/onboarding`; returns `{ id, email, handle }`. `React.cache`. |
| Edit | `app/(dashboard)/dashboard/page.tsx` | Use `requireOnboardedUser()` in place of `getSessionUser()`. |
| Edit | `lib/auth/actions.ts` | `signUp` redirects to `/onboarding` (login keeps `/dashboard`, which forwards if needed). |
| Edit | `proxy.ts` | Matcher `['/dashboard/:path*', '/onboarding']`. |
| Edit | `docs/routing.md`, `docs/auth.md`, `docs/ui.md`, `docs/data-mutations.md` | Place `/onboarding`, the onboarding gate rule, the matcher, the suggestion source and no reserved names, `checkHandleAvailability` as the one read-only action (live validation), and the `?claimed=1` success step. |

## Steps
1. **Validation and helpers:** `lib/validation/handle.ts`, `lib/handle/suggest-handles.ts`, `lib/db/cache-tags.ts`, `lib/db/queries/user.ts`.
2. **Actions** (`lib/handle/actions.ts`):
   - **`claimHandle`:** `requireUserId` → `claimHandleSchema.safeParse` → read the old handle → if the handle exists on another user (`{ handle, _id: { $ne: userId } }`), return "That username is taken" → `updateOne({ _id: userId }, { $set: { handle } }, { runValidators: true })`, catching `11000` → same field error → `updateTag` for the user tag, the old handle (if any) and the new handle → `redirect('/onboarding?claimed=1')`.
   - **`checkHandleAvailability`:** `requireUserId` → parse → `exists` on another user → `ActionResult<{ available: boolean }>`. The user's own current handle counts as available.
3. **Gate:**
   - Add `requireOnboardedUser()` and use it on `/dashboard`.
   - **`/onboarding` page logic:** no session → `/login?callbackUrl=%2Fonboarding`; handle set and no `?claimed` → `redirect('/dashboard')`; otherwise render the flow (success state when `claimed` and a handle is set). The `?claimed=1` step is needed because `updateTag` re-renders the calling route; without it, the gate would redirect before the success screen shows.
   - Add `/onboarding` to the proxy matcher. Change the `signUp` redirect to `/onboarding`.
4. **UI:**
   - **Badge:** build it per `ui.md`.
   - **Input:** add `success` and the icons.
   - **Onboarding page and components:** match the design using `Card` (lg), `Button` (primary lg fullWidth for Continue, `href` for "Go to dashboard", secondary sm chips, ghost text button for "Change username"), `Input` with `prefix="linkbase.to/"`, `Avatar`, `UserMenu` and `Wordmark`.
   - **Layout:** two columns at max 960px, gap 48px, wrapping on small screens.
   - **Continue:** disabled until the format is valid and the server says the handle is available.
   - **Stale checks:** results for an old value are ignored.
   - **Suggestions:** the server filters the candidates with `findTakenHandles` and passes up to 3 as props. With none, the chips block is hidden.
5. **Docs:** update the four docs listed above.
6. Fetch live docs through Context7 (Next.js 16.5 `redirect`/`updateTag`/`searchParams`, Mongoose 9, Zod 4) and read the bundled Next guides before coding. Then run `npx tsc --noEmit` and `npm run lint`.

## Open questions
- **Server Action file location** is TBD in `architecture.md`. The plan follows the `lib/auth/actions.ts` precedent with `lib/handle/actions.ts`; say if you want another place.
- **Rate limiting** on `checkHandleAvailability` / `claimHandle` is TBD in `security.md`. None is planned, since handles are public on profiles anyway.
- **The landing page's `?handle=`** (from "Claim your Linkbase") is dropped by `/signup` today, so prefilling onboarding with it is not in this plan.

## QA Scenarios
- **Happy path:** Sign up `gabbas@example.com` / `correct horse` → lands on `/onboarding` with "Account created", the email in the header, and chips including "gabbas". Type `Gabbas_Dev` → field shows `gabbas_dev`, "linkbase.to/gabbas_dev is available", preview `@gabbas_dev`. Continue → "You're all set", "linkbase.to/gabbas_dev". "Go to dashboard" → `/dashboard`. In the DB, `users.handle` is `gabbas_dev`.
- **Auth boundary:** A signed-out visitor opens `/onboarding` → `/login?callbackUrl=%2Fonboarding`. A signed-in user without a handle opens `/dashboard` → `/onboarding`. A user with a handle opens `/onboarding` → `/dashboard`.
- **Validation:** Type `ab` → "At least 3 characters"; type `bad name!` → "Use only lowercase letters, numbers, - and _". Continue stays disabled and no handle is saved.
- **Edge case:** User A claims `taken_one`. User B (own account) types `taken_one` → "That username is taken", Continue disabled. B's email `taken_one@example.com` → the `taken_one` chip is not offered.
- **Edge case:** From "You're all set", click "Change username", pick `gabbas-links` → success shows `linkbase.to/gabbas-links`. Another user can now claim `gabbas_dev`.
- **Edge case:** Click a suggestion chip → the input fills with it, shows "… is available", and Continue enables.

## Verification
- `npx tsc --noEmit`, `npm run lint`, `npm run build`.
- `write-tests` for `handleSchema` and `suggestHandleCandidates`, then `npm run test`.
- `run-qa-suite` with the scenarios above against `linkbase-test`.
