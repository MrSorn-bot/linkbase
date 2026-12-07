# Linkbase — Routing

The route map for the App Router: which URLs exist, which folder serves each one, and who can open them. For access rules see `auth.md`; for page layouts see `ui.md`. Anything not decided yet is marked **TBD**.

---

## 1. Route map

| URL | Folder | Access |
|---|---|---|
| `/` | `app/page.tsx` | Public: landing page |
| `/user/[handle]` | `app/user/[handle]/page.tsx` | Public: profile, read-only |
| `/login` | `app/(auth)/login/page.tsx` | Public: sign-in |
| `/signup` | `app/(auth)/signup/page.tsx` | Public: create an account (email + password, no handle) |
| `/onboarding` | `app/(dashboard)/onboarding/page.tsx` | Signed-in users only: pick a handle (users with a handle go on to `/dashboard`) |
| `/dashboard` | `app/(dashboard)/dashboard/page.tsx` | Signed-in users with a handle (otherwise → `/onboarding`) |
| `/dashboard/add-links` | `app/(dashboard)/dashboard/add-links/page.tsx` | Signed-in users only |
| `/api/auth/*` | `app/api/auth/[...nextauth]/route.ts` | Auth.js handlers (OAuth callbacks) |
| `/api/webhooks/*` | `app/api/webhooks/<service>/route.ts` | Third-party webhooks (none yet) |

**Route groups `(auth)` and `(dashboard)` don't appear in the URL.** They only group folders so each group can share a layout. Two routes in different groups must not resolve to the same URL, or the build fails.

Not placed yet (**TBD**): any other `(auth)` pages (error, verify email, password reset), and the routes behind the dashboard's Links / Shop tabs.

## 2. Folder tree

```
app/
  layout.tsx                    # root layout: <html>, fonts, globals.css
  page.tsx                      # /
  not-found.tsx                 # app-wide 404
  global-error.tsx              # catches errors in the root layout (TBD)
  user/
    [handle]/
      page.tsx                  # /user/[handle]
      not-found.tsx             # unknown handle (no loading.tsx: the page has its own <Suspense> fallback)
  (auth)/
    layout.tsx                  # minimal centered layout for auth screens
    login/
      page.tsx                  # /login
  (dashboard)/
    layout.tsx                  # dashboard shell: promo bar, rail, top row (ui.md)
    loading.tsx
    error.tsx
    onboarding/
      page.tsx                  # /onboarding
    dashboard/
      page.tsx                  # /dashboard
      add-links/
        page.tsx                # /dashboard/add-links
  api/
    auth/[...nextauth]/route.ts
    webhooks/<service>/route.ts
```

Put `add-links` under the `dashboard` segment, so the proxy matcher `/dashboard/:path*` in `auth.md` covers it without any change.

> `ui.md` describes adding a link as a **dialog** on `/dashboard`. Whether `/dashboard/add-links` is a full page, or a dialog opened over the dashboard (intercepting route `@modal/(.)add-links` plus a full-page fallback), is **TBD**.

## 3. Protected routes: `(dashboard)`

- Everything in `app/(dashboard)/` requires a signed-in user. `proxy.ts` redirects signed-out visitors to `/login?callbackUrl=…` (`auth.md` §4).
- **Next.js 16 renamed Middleware to Proxy.** The file is `proxy.ts`, not `middleware.ts`.
- The proxy matcher lists **URLs**, not folders. When you add a top-level segment under `(dashboard)` that isn't below `/dashboard`, add it to the matcher in the same change.
- The proxy matcher is `['/dashboard/:path*', '/onboarding']`.
- **Onboarding gate:** every `(dashboard)` page except `/onboarding` calls `requireOnboardedUser()` (`lib/auth/session.ts`), which sends signed-out users to `/login` and users without a handle to `/onboarding`. `/onboarding` itself sends users who have a handle to `/dashboard`, except right after claiming (`?claimed=1`, set by `claimHandle`), when it shows the success state.
- The proxy only redirects. Each page and Server Action still calls `requireUserId()` (`auth.md` §5). Don't rely on `(dashboard)/layout.tsx` for the check, because layouts don't re-render on client navigation.

## 4. Auth routes: `(auth)`

- `(auth)` holds the sign-in screens and has its own layout, without the dashboard shell.
- These routes must stay **outside** the proxy matcher, or the redirect to `/login` loops forever.
- If a signed-in user opens `/login` or `/signup`, the page redirects them to `/dashboard` (a session check inside `<Suspense>`, not in the proxy, so the proxy matcher stays `/dashboard/:path*`).
- `/api/auth/*` belongs to Auth.js, not to `(auth)`. It is a Route Handler (§6).

## 5. `layout.tsx`, `loading.tsx` and `error.tsx`

Add each file only where a segment needs it. A file covers its own segment and everything nested below it.

| File | Add it when | Notes |
|---|---|---|
| `layout.tsx` | Several pages share UI (shell, nav) | One root layout (`app/layout.tsx`). `(auth)` and `(dashboard)` each have a group layout. Layouts don't re-render on navigation, so never do auth checks here. |
| `loading.tsx` | The segment waits on data | Wraps the page in `<Suspense>` and shows the fallback straight away. |
| `error.tsx` | The segment can fail at runtime (database, network) | Must be a Client Component (`'use client'`). Props are `error: unknown` and `retry()` (Next.js 16), not `reset`. Narrow `error` with `instanceof Error` before reading `message` / `digest`. |
| `not-found.tsx` | The segment calls `notFound()` | Used for an unknown or invalid `/user/[handle]`. It replaces the whole page, so it renders its own background. Streamed after the shell, so the status is 200 + `noindex` (`data-fetching.md` §4). |

These files use `export default`. That is one of the allowed exceptions in `coding-standards.md` §4.

**With `cacheComponents` on** (it is on in `next.config.ts`):

- If a layout reads the session (`cookies()` / `auth()`) or loads uncached data, put that part in its own `<Suspense>`. Otherwise the build errors, and `loading.tsx` won't cover it. In the dashboard shell, wrap the account avatar or user menu, not the whole layout.
- A `notFound()` that runs at request time after the shell has started streaming keeps a `200` status. Check the bundled `loading.md` before relying on a real `404` status for unknown handles.

## 6. Route Handlers (`app/api/`) vs Server Actions

**`app/api/` is only for webhooks and third-party callbacks.** It currently holds:

- `api/auth/[...nextauth]`: Auth.js sign-in, OAuth callbacks and sign-out
- `api/webhooks/<service>`: incoming webhooks (none yet)

**All other data work goes through Server Actions:** creating, editing, deleting and reordering links, and updating the profile. Don't add a Route Handler for your own UI to call.

| Need | Use |
|---|---|
| A form or button in our UI changes data | Server Action (verb-first: `createLink`, `deleteLink`) |
| Reading data for a page | A Server Component calling a `lib/` data helper; no API route |
| An outside service calls us (payment webhook, OAuth redirect) | Route Handler in `app/api/` |

Rules for webhook handlers:

- Verify the provider's signature before doing anything, using the raw request body. Reject anything unsigned or with a bad signature.
- Make them idempotent. Providers retry, so the same event can arrive more than once.
- No session here. Find the user from the verified event payload, and still scope every query by that `userId` (`database.md` §5).
