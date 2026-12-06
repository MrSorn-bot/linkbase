# Linkbase — Security

Secrets, HTTP security headers, rate limiting, and safe rendering of user content. Access control (sessions, ownership) is in `auth.md` and `database.md` §5; error exposure is in `errors-and-validation.md` §6. Anything not decided yet is marked **TBD**.

---

## 1. Secrets

- **All secrets live in environment variables.** Never hard-code them, never commit them, and never put them in docs, tests or log output.
- **Local:** `.env.local`, which is git-ignored.
- **Template:** `.env.example` is committed, with every variable name and an empty or placeholder value, plus a comment on what it is and where to get it:

  ```bash
  # .env.example — copy to .env.local and fill in
  MONGODB_URI=            # MongoDB connection string (database.md §2)
  AUTH_SECRET=            # generate with: npx auth secret (auth.md §2)
  # provider keys: TBD (auth.md §8)
  ```

- **`.gitignore`:** the current rule `.env*` also ignores `.env.example`. Add an exception right after it:

  ```gitignore
  .env*
  !.env.example
  ```

- When you add a new env variable, add it to `.env.example` in the same change.
- Only variables prefixed `NEXT_PUBLIC_` reach the browser. **Never** give a secret that prefix.
- Read secrets only in server-only code (`lib/db`, `lib/auth`, Route Handlers). Fail fast at startup if a required one is missing, as `connectDB()` does.
- Production secrets go in the host's env settings (**TBD**). If a secret leaks, rotate it. Rotating `AUTH_SECRET` signs out every user.

## 2. Security headers

Set in **`next.config.ts`** (this project uses the TypeScript config, not `next.config.js`) with `headers()`:

```ts
// next.config.ts (merge into the existing config)
const isDev = process.env.NODE_ENV === 'development';

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`, // React needs eval in dev
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",           // + avatar hosts: TBD
  "font-src 'self'",                       // next/font self-hosts Google fonts
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",                    // + OAuth provider origin: see below
  "frame-ancestors 'none'",
  'upgrade-insecure-requests',
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
];

const nextConfig: NextConfig = {
  // ...existing options
  async headers() {
    return [{ source: '/(.*)', headers: securityHeaders }];
  },
};
```

| Header | Value | Protects against |
|---|---|---|
| `Content-Security-Policy` | Above | Script injection, loading from unknown origins, clickjacking (`frame-ancestors`) |
| `X-Frame-Options` | `DENY` | Clickjacking in older browsers (the same rule as `frame-ancestors 'none'`) |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | Leaking full URLs to the external sites users click through to |

Notes:

- **Why there's no nonce:** a nonce-based CSP needs every page rendered dynamically, and the Next.js docs say it is incompatible with the prerendered static shell that `cacheComponents` / partial prefetching use. So the CSP is static, set in `next.config.ts`, and allows `'unsafe-inline'` scripts. Moving to a hash-based CSP (experimental SRI) is **TBD**.
- **`form-action` and OAuth:** Chrome applies `form-action` to redirects after a form submits. Auth.js sign-in POSTs to `/api/auth/signin/<provider>` and then redirects to the provider. Add that provider's authorization origin to `form-action`, or sign-in will be blocked.
- **Avatars:** if profile images come from an OAuth provider or an upload host, add that host to `img-src` (or serve them through `next/image`, which loads from `'self'`).
- Check the CSP in the browser console after every change that adds a third-party script, font or image host.
- Also worth adding: `X-Content-Type-Options: nosniff` and `Strict-Transport-Security` (if the host doesn't already set it) (**TBD**).

## 3. Rate limiting

| Target | Key | Where | When exceeded |
|---|---|---|---|
| **Sign-in attempts** | Client IP (+ email, for email or credentials sign-in) | Wrap the Auth.js `POST` handler in `app/api/auth/[...nextauth]/route.ts` before calling `handlers.POST` | `429 Too Many Requests` with a generic body |
| **Link creation** | `userId` | Inside `createLink`, right **after** `requireUserId()` and before validation | **Return** `{ ok: false, formError: 'Too many links created. Try again later.' }`. It's an expected failure (`data-mutations.md` §3) |

- One helper, for example `lib/rate-limit/` with `checkRateLimit(key, limit, windowSeconds)`, used by both.
- Storage: **TBD**. It must be shared across server instances, so not in-memory. One option with no new infrastructure: a MongoDB collection of counters with a TTL index on the window expiry.
- Limits and windows: **TBD** (for example N sign-in attempts per IP per 15 min, M links per user per hour).
- Client IP: read it from `x-forwarded-for` **only when** the host's proxy sets it reliably (**TBD** per host). Otherwise any client can spoof it.
- Limit by user, not only by IP, wherever a session exists.
- With OAuth-only sign-in, the provider handles most brute-force protection. The sign-in limit matters most for email or credentials sign-in.

## 4. User-generated content

Link **titles**, **URLs**, handles, and profile fields such as bio are untrusted, both on the dashboard and on the public profile.

**Escape on render:**

- Render them as React text (`{link.title}`). React escapes them.
- **Never** use `dangerouslySetInnerHTML` with user content.
- Don't build HTML strings, `<script>` contents, or inline styles from user content.
- Metadata (`generateMetadata` title/description from a profile) goes through Next.js, which escapes it. Don't hand-build `<meta>` tags.

**URLs:**

- Validate on write: `z.url({ protocol: /^https?$/ })` (`errors-and-validation.md` §2), so `javascript:`, `data:` and other schemes never get stored.
- Render only stored, validated URLs in `href`. React 19 also blocks `javascript:` URLs, but don't rely on that.

**Outbound links** (any `href` that leaves our site, including every ProfileLinkButton):

```tsx
<a href={link.url} target="_blank" rel="noopener noreferrer">
  {link.title}
</a>
```

- **Always** `rel="noopener noreferrer"`. `noopener` stops the opened page from controlling ours through `window.opener`; `noreferrer` stops the Referer from being sent.
- Put this in the shared link components (`ProfileLinkButton`, and any external link in `components/ui/`), so pages don't add it by hand.
- Adding `nofollow ugc` for SEO on user links: **TBD**.

## 5. TBD

| Item | Status |
|---|---|
| Rate-limit storage, limits, and the trusted IP header | TBD |
| Hash-based CSP (SRI) instead of `'unsafe-inline'` | TBD |
| OAuth provider and avatar origins for the CSP | TBD (depends on providers in `auth.md`) |
| `X-Content-Type-Options`, HSTS, `Permissions-Policy` | TBD |
| Where production secrets are stored | TBD |
