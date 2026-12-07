# Linkbase — Authentication & Authorization

Sign-in, sessions and access control use **NextAuth (Auth.js v5)**. For the data layer see `database.md`; for folder rules see `architecture.md`. Anything not decided yet is marked **TBD**.

> Installed: `next-auth@5.0.0-beta.32` (pinned exactly; v5 is only on npm's `beta` tag). Sign-in is **email + password** through the Credentials provider, with **no database adapter**. Users are created by the `signUp` Server Action in `lib/auth/actions.ts`.

---

## 1. Access model

| Area | Who can access | Enforced by |
|---|---|---|
| `app/(dashboard)/*` | Signed-in users only, **protected by default** | `proxy.ts` (redirect) + a session check in every page and data read |
| `/user/[handle]` (public profile) | Anyone | Nothing to enforce. Read-only; returns public fields only |
| Server Actions | Signed-in users, on **their own** data only | An identity check inside each action + a `userId` filter on every query |
| `/`, sign-in pages, `/api/auth/*` | Anyone | — |

There are three layers, and each one assumes the layer before it can be bypassed:

1. **Proxy:** an optimistic redirect for signed-out visitors. It is fast, but it doesn't protect anything on its own.
2. **Server-side identity check:** every page, data read and Server Action gets the user id from the session on the server.
3. **Ownership check in the database:** every query filters by that `userId` (`database.md` §5).

## 2. Files

```
proxy.ts                              # Next.js 16 Proxy (formerly middleware.ts)
app/api/auth/[...nextauth]/route.ts   # Auth.js route handlers
lib/auth/
  config.ts                           # shared config: providers, callbacks, pages (no adapter)
  index.ts                            # NextAuth() instance: exports auth, handlers, signIn, signOut
  session.ts                          # requireUserId(), the identity check
lib/types/next-auth.d.ts              # adds `id` to Session["user"]
```

- **Next.js 16 renamed Middleware to Proxy.** The file is `proxy.ts` at the project root and it exports `proxy`. Don't create `middleware.ts`; that convention is deprecated.
- Everything in `lib/auth/` is server-only. Client Components get user data as props from a Server Component.
- Secrets: `AUTH_SECRET` (and any provider keys) go in `.env.local` and are never committed. Generate the secret with `npx auth secret`.

## 3. Configuration

```ts
// lib/auth/config.ts — no database imports here, so proxy.ts can use it
import type { NextAuthConfig } from 'next-auth';

export const authConfig = {
  providers: [], // Credentials is added in index.ts, because it needs MongoDB
  pages: { signIn: '/login' }, // app/(auth)/login, see routing.md
  callbacks: {
    jwt({ token, user }) {
      if (user?.id) token.id = user.id; // user is only present on sign-in
      return token;
    },
    session({ session, token }) {
      if (typeof token.id === 'string') session.user.id = token.id;
      return session;
    },
  },
} satisfies NextAuthConfig;
```

```ts
// lib/auth/index.ts
import NextAuth from 'next-auth';

import { authConfig } from './config';

export const { auth, handlers, signIn, signOut } = NextAuth({
  ...authConfig,
  session: { strategy: 'jwt' },
  providers: [Credentials({ /* authorize: see below */ })], // no adapter
});
```

`authorize` (in `lib/auth/index.ts`) validates with `logInSchema`, counts the attempt against `login:<email>` (`security.md` §3), looks the user up with `passwordHash` selected, and verifies it with `lib/auth/password.ts` (Node `crypto.scrypt`, random salt, `timingSafeEqual`). An unknown email still runs a verify against a dummy hash, so timing doesn't reveal which emails exist. Failures throw a `CredentialsSignin` subclass: code `invalid_credentials` (wrong email or password, never said which) or `rate_limited`. The `logIn` Server Action turns those into a `formError`; every other error, including the success redirect, is rethrown.

The `id` on `Session['user']` and the JWT is typed in `lib/types/next-auth.d.ts` (the JWT augmentation targets `@auth/core/jwt`, which `next-auth/jwt` re-exports).

```ts
// app/api/auth/[...nextauth]/route.ts
import { handlers } from '@/lib/auth';
export const { GET, POST } = handlers;
```

**Why JWT sessions:** the proxy runs on every matched request, including prefetches. With JWT it only decrypts the session cookie and never hits MongoDB. The cost is that a JWT can't be revoked before it expires. Session `maxAge` is **TBD**.

## 4. Protecting `app/(dashboard)/*`

**Route groups don't appear in the URL.** `app/(dashboard)/dashboard/page.tsx` is served at `/dashboard`, not `/(dashboard)/dashboard`. So the proxy matcher lists the **URL paths** the group serves, and it must be updated whenever a new top-level segment is added under `(dashboard)`.

```ts
// proxy.ts
import NextAuth from 'next-auth';

import { authConfig } from '@/lib/auth/config';

const { auth } = NextAuth(authConfig);

export const proxy = auth((req) => {
  if (!req.auth) {
    const url = new URL('/login', req.nextUrl.origin);
    url.searchParams.set('callbackUrl', req.nextUrl.pathname);
    return Response.redirect(url);
  }
});

export const config = {
  // Every URL served by app/(dashboard)/*. Keep in sync with the folder.
  matcher: ['/dashboard/:path*', '/onboarding'],
};
```

- The proxy is **only the first layer**. The Next.js docs say Proxy must not be your whole authorization solution: it shouldn't query the database, and it doesn't run for every way data can be reached.
- **Don't rely on `app/(dashboard)/layout.tsx` for the check.** Layouts don't re-render on client navigation, and a layout doesn't stop its child segments from rendering. Check the session in each page and data read instead, through `requireUserId()` or a data helper that calls it.
- Never redirect to a page the proxy also protects, or you get a redirect loop. `/login` must stay outside the matcher.

## 5. Identity check: `requireUserId()`

```ts
// lib/auth/session.ts
import 'server-only';
import { auth } from '@/lib/auth';

export async function requireUserId(): Promise<string> {
  const session = await auth();
  const id = session?.user?.id;
  if (!id) throw new Error('Unauthorized');
  return id;
}
```

`(dashboard)` pages other than `/onboarding` use `requireOnboardedUser(callbackPath)` from the same file: no session → `/login`, no handle yet → `/onboarding`. Other pages and the header use `getSessionUser()`: it returns `{ id, email } | null` (wrapped in `React.cache`, so one session read per request) and the page calls `redirect('/login')` itself. With `cacheComponents`, any component that reads the session must sit inside `<Suspense>`.

**Every Server Action starts with `requireUserId()`**, before parsing input or touching the database. A Server Action is a public POST endpoint: anyone can call it from any page, and the proxy matcher doesn't cover it.

```ts
'use server';
export async function deleteLink(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const userId = await requireUserId();                  // 1. who is calling (from the session)
  const id = objectIdSchema.safeParse(formData.get('id')); // 2. validate input with Zod; never accept userId from it
  if (!id.success) return { ok: false, formError: 'Link not found' };
  await connectDB();
  const { deletedCount } = await LinkModel.deleteOne({ _id: id.data, userId }); // 3. ownership check in the query
  if (deletedCount === 0) return { ok: false, formError: 'Link not found' };
  return { ok: true, data: undefined };
}
```

Validation and the `ActionResult` type are described in `errors-and-validation.md`.

Rules:

- The user id comes **only** from `auth()` on the server. Never take it from form data, params, the request body or a client-side session.
- A user can **read and write only their own links**. Every query has `userId` in its filter (`database.md` §5). Hiding something in the UI is not an access check.
- A query that matches nothing is "not found". Don't reveal that the document belongs to someone else.

## 6. Public profile: `/user/[handle]`

- Outside the proxy matcher. No session needed.
- **Read-only.** Look up the User by `handle`, then read that user's links. Return only public fields and visible links, as plain objects (not Mongoose documents).
- No Server Action reachable from this page may write data without `requireUserId()`.
- Unknown handle → `notFound()`.

## 7. Security practices

| Practice | How |
|---|---|
| Session cookie | Auth.js defaults: `httpOnly`, `secure` in production, `sameSite=lax`, encrypted JWT. Don't override them. |
| Secret | A strong random `AUTH_SECRET` in env; rotate it if leaked (this signs out every user). |
| CSRF | Auth.js protects its own routes; Next.js checks the Origin of Server Action requests. Do mutations only in Server Actions or POST handlers, never in GET. |
| Minimal session | The session holds `user.id` (plus provider name/email/image). Put no roles or secrets in the token. |
| Redirects | `callbackUrl` stays a relative path on the same site, so there are no open redirects. |
| Errors | Return the same "not found" / "unauthorized" for anything the caller doesn't own. |

## 8. TBD

| Item | Status |
|---|---|
| Sign-in providers | Decided: Credentials (email + password). OAuth / magic link: TBD |
| Database adapter | Decided: none. Users are created through Mongoose in `signUp`; `User.handle` is optional with a partial unique index (`database.md` §4) |
| Sign-in page design | Decided: `/login` and `/signup` in `app/(auth)/`, gray page with a white Card (`ui.md` Welcome pattern) |
| Session `maxAge` and refresh | TBD (Auth.js default, 30 days) |
| Whether `/onboarding` sits inside `(dashboard)` | Decided: yes (`app/(dashboard)/onboarding`), in the proxy matcher. Pages gate on the handle with `requireOnboardedUser()`, a DB read scoped to the session's user id (the JWT doesn't carry the handle) |
| Rate limiting on sign-in | Decided: in `authorize` and `signUp` (`security.md` §3) |
| Password reset, email verification, account deletion | TBD (not built) |
