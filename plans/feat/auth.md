# Plan: Authentication (NextAuth credentials: sign up, log in, user menu)

## Goal
A visitor can create an account with **email + password** (no username) at `/signup`, log in at `/login`, and log out. Signed-in users see their avatar in the header with a dropdown (email, Dashboard, Log out). `/dashboard` is protected: signed-out visitors are sent to `/login` and come back afterwards.

## Context
- `docs/auth.md` defines the setup (Auth.js v5, JWT sessions, `lib/auth/{config,index,session}.ts`, `proxy.ts`, `requireUserId()`) but leaves providers, the adapter and the sign-in design TBD. This feature fills those in: **Credentials provider, no adapter**.
- Already built: `connectDB()` (`lib/db/connect.ts`, on `feat/database`), Button, Wordmark and Accordion in `components/ui/`, and the landing hero header (Log in / Sign up free).
- Not installed yet: `next-auth`, `zod`. **Auth.js v5 is still only on npm's `beta` tag** (`5.0.0-beta.32`, which supports Next 16). It's the version the docs chose; pin it exactly.
- Your decisions:
  - Stack `feat/auth` on `feat/database`.
  - Add a minimal protected `/dashboard`.
  - Passwords are 8–72 characters, with no composition rules.
  - Include the sign-in rate limit, using MongoDB TTL counters.

## Docs followed
- `docs/auth.md`: file layout. `config.ts` has no database imports (the proxy uses it), while the provider with its DB lookup lives in `index.ts`. `proxy.ts` with matcher `/dashboard/:path*`, JWT `id` callbacks, `requireUserId()`, relative-only `callbackUrl`, and the default cookie settings.
- `docs/database.md`: the User model with `strict`, `strictQuery: 'throw'`, timestamps, `schema.index()` and the re-registration guard. Scope every query, and use `.lean()` DTOs.
- `docs/data-mutations.md` + `docs/errors-and-validation.md`: Server Actions return an `ActionResult`. Zod validates at the boundary (shared schemas in `lib/validation/`), duplicate key `11000` becomes a field error, unexpected errors are thrown, and no raw error text reaches the client.
- `docs/routing.md`: `(auth)` group with its own layout, outside the proxy matcher. `(dashboard)` is guarded. With `cacheComponents`, session reads go inside `<Suspense>`.
- `docs/security.md`: secrets only in env (`AUTH_SECRET`), and `checkRateLimit()` in `lib/rate-limit/` backed by a MongoDB TTL collection.
- `docs/ui.md` + `docs/design-system.md`: Input, Card and Avatar specs (cobalt fill, white initial). Focus ring, 44px targets, `aria-invalid`/`aria-describedby`, and a keyboard-navigable menu (`aria-haspopup`/`aria-expanded`). The auth page layout follows the Welcome-page pattern (gray-100 page, white Card max 520px).
- `docs/coding-standards.md` + `docs/architecture.md`: named exports, kebab-case files, `server-only` in `lib/auth` and `lib/db`, and `ui/` never imports from feature folders.
- `vercel-react-best-practices`: authenticate Server Actions, minimal props to Client Components, and Suspense around dynamic parts.

## Files
| Action | Path | Purpose |
| --- | --- | --- |
| Edit | `package.json` | `next-auth@5.0.0-beta.32` (exact), `zod` |
| Create | `lib/db/models/user.ts` | `email` (required, lowercase, trim, unique), `passwordHash` (required, `select: false`), `handle` (optional, the existing rules, **partial** unique index on documents that have one), timestamps |
| Create | `lib/db/models/rate-limit.ts` | `{ key, count, expiresAt }` with a TTL index (`expireAfterSeconds: 0`) and a unique `key` |
| Create | `lib/rate-limit/check-rate-limit.ts` | `checkRateLimit(key, limit, windowSeconds)`: atomic upsert + `$inc`, retry once on `11000`, returns `{ allowed }` |
| Create | `lib/auth/password.ts` | `hashPassword` / `verifyPassword` with Node's built-in `crypto.scrypt` (random salt, `timingSafeEqual`, no native dependency) |
| Create | `lib/auth/config.ts` | `pages: { signIn: '/login' }`, `jwt`/`session` callbacks adding `id` (per auth.md §3), `providers: []` |
| Create | `lib/auth/index.ts` | `NextAuth({ ...authConfig, session: { strategy: 'jwt' }, providers: [Credentials({ authorize })] })` |
| Create | `lib/auth/session.ts` | `requireUserId()` (throws, for actions) and `getSessionUser()` (`{ id, email } \| null`, for pages and the header) |
| Create | `lib/auth/actions.ts` | `'use server'`: `signUp`, `logIn`, `logOut` |
| Create | `lib/types/next-auth.d.ts` | Add `id` to `Session['user']` and the JWT |
| Create | `lib/types/action-result.ts` | `ActionResult` (errors-and-validation.md §3) |
| Create | `lib/validation/auth.ts` | `emailSchema`, `passwordSchema` (8–72), `signUpSchema`, `logInSchema` (login only checks that the password isn't empty) |
| Create | `lib/validation/result.ts` | `validationFailure()` (errors-and-validation.md §3) |
| Create | `app/api/auth/[...nextauth]/route.ts` | `export const { GET, POST } = handlers` |
| Create | `proxy.ts` | auth.md §4: redirect signed-out visitors on `/dashboard/:path*` to `/login?callbackUrl=…` |
| Create | `app/(auth)/layout.tsx` | gray-100 page, wordmark top bar, centered column |
| Create | `app/(auth)/login/page.tsx`, `app/(auth)/signup/page.tsx` | Card + form. A signed-in visitor is redirected to `/dashboard`, with the session read inside `<Suspense>` |
| Create | `components/auth/login-form.tsx`, `components/auth/signup-form.tsx` | `'use client'`, `useActionState`, inline field errors, pending state, a link to the other page |
| Create | `components/auth/user-menu.tsx` | `'use client'` dropdown: avatar button → email, "Dashboard", "Log out" (form → `logOut`). Escape / click-outside close it, arrow keys move between items, and focus returns to the button |
| Create | `components/auth/header-account.tsx` | Server: `getSessionUser()` → `UserMenu`, or the Log in / Sign up buttons |
| Create | `components/ui/input.tsx`, `components/ui/card.tsx`, `components/ui/avatar.tsx` | ui.md primitives (label, hint, error with `aria-*`; Card elevation and padding; Avatar initial) |
| Create | `app/(dashboard)/dashboard/page.tsx` | Placeholder: header (wordmark + UserMenu) and "Signed in as {email}". Guarded by `getSessionUser()` → `redirect('/login')` |
| Edit | `components/landing/hero.tsx` | Replace the static nav with `<Suspense fallback={…}><HeaderAccount /></Suspense>`. "Sign up free" → `/signup` |
| Edit | `components/landing/claim-handle-form.tsx` | `action="/signup"` (signup asks for no username, so the `handle` param is kept for onboarding later) |
| Edit | `docs/auth.md`, `docs/database.md`, `docs/security.md`, `docs/routing.md`, `docs/errors-and-validation.md` | Record the decisions: credentials and no adapter, the User fields and partial handle index, rate-limit storage and limits (and that it lives in `authorize`), the `/signup` route, and remove the "not installed yet" notes |

## Steps
1. Branch: `git switch feat/auth && git reset --hard feat/database` (`feat/auth` has no commits of its own), then save this plan as `plans/feat/auth.md`.
2. Look up current docs: Context7 for Auth.js v5 (Credentials `authorize`, `CredentialsSignin` with a custom `code`, `signIn`/`signOut` in Server Actions, `AuthError`), Zod 4, and Mongoose partial indexes and TTL. Also read the bundled `guides/authentication-with-cache-components.md` and the `proxy` docs.
3. `npm i next-auth@5.0.0-beta.32 zod`.
4. Data layer: User model, RateLimit model, `checkRateLimit()`, `password.ts`.
5. Validation and types: `ActionResult`, `validationFailure`, the auth schemas, and the `next-auth` type augmentation.
6. Auth core: `config.ts`, `index.ts` and the route handler. In `authorize`:
   - Validate with `logInSchema`, then check the rate limit on `login:<email>`.
   - Look up the email and verify the password.
   - If the email is unknown, run a dummy verify so the timing matches.
   - Return `{ id, email }` or `null`.
   - If the rate limit is exceeded, throw a `CredentialsSignin` with `code = 'rate_limited'`.

   Doing all this in `authorize` covers both the Server Action and a direct POST to `/api/auth/callback/credentials`.
7. Actions:
   - `signUp`: rate-limit `signup:<ip>`, then validate, then check whether the email is taken and catch `11000` (→ `fieldErrors.email`), then create the user, then `signIn('credentials', { redirectTo: '/dashboard' })`.
   - `logIn`: validate, then sanitize `callbackUrl` (a relative path starting with a single `/`, else `/dashboard`), then call `signIn`. A `CredentialsSignin` becomes `formError` ("Invalid email or password" or the rate-limit message). Any other error is rethrown, including the redirect.
   - `logOut`: `signOut({ redirectTo: '/' })`.
8. `session.ts` and `proxy.ts`.
9. UI: Input, Card and Avatar, then the `(auth)` layout, pages and forms, then UserMenu and HeaderAccount, then the hero change and the `/dashboard` placeholder.
10. Doc updates.
11. Run `npx tsc --noEmit`, `npm run lint` and `npm run build`.
12. **Your step:** run `npx auth secret` (it writes `AUTH_SECRET` into `.env.local`; I can't edit that file) and make sure `MONGODB_URI` is set.

## Open questions
- **Folder for Server Action files** is TBD in the docs. This plan uses `lib/auth/actions.ts`.
- **Signup reveals whether an email is registered** ("An account with this email already exists"). This is the usual trade-off for a usable signup; login stays generic. A future email-verification flow could remove it.
- **Client IP for the signup limit** comes from `x-forwarded-for`, which can only be trusted behind your host's proxy (TBD per host). Locally it falls back to one shared key.
- **Session `maxAge`** stays at the Auth.js default (30 days), because the docs leave it TBD. Production also needs `AUTH_SECRET` set on the host; `AUTH_URL`/trust-host depends on the host (TBD).
- **Not included:** password reset, email verification, account deletion, and OAuth providers. Each is a separate feature.
- **UI copy** for errors and labels isn't defined in the docs. I'll use plain wording, and you can change it.

## QA Scenarios
- **Happy path:** At `/signup`, enter `new@example.com` / `correct horse` → account created, land on `/dashboard`. The header avatar shows "N", and the menu lists the email; "Log out" returns to `/` with Log in / Sign up showing.
- **Auth boundary:** A signed-out visitor opens `/dashboard` → redirected to `/login?callbackUrl=%2Fdashboard`, and lands on `/dashboard` after logging in. A signed-in user opening `/login` or `/signup` → redirected to `/dashboard`.
- **Validation:** Sign up with `bob@` and `short` → inline errors under both fields (invalid email, at least 8 characters), focus moves to the first invalid field, and no user is created.
- **Edge case:** Sign up with `New@Example.com` when `new@example.com` exists → "An account with this email already exists". Log in with a wrong password or an unknown email → the same "Invalid email or password" for both.
- **Edge case:** The 6th failed login for one email within 15 minutes → "Too many attempts. Try again later.", even with the correct password.
- **Edge case:** Log in from `/login?callbackUrl=https://evil.example` → lands on `/dashboard`, never off-site.

## Verification
- `npx tsc --noEmit`, `npm run lint` and `npm run build`. `/` stays prerendered, with the header account section as the only dynamic hole; `/dashboard` is dynamic.
- With `MONGODB_URI` and `AUTH_SECRET` set, run `npm run dev` and walk through the QA scenarios (`run-qa-suite`). Check in mongosh that `users` stores `passwordHash` (never the password) and that `ratelimits` documents expire.
