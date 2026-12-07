# Linkbase — Data Fetching

How pages read data, what is cached, and how caches are cleared after a change. For query scoping see `database.md` §5; for mutations see `errors-and-validation.md`. Caching here uses the **Cache Components** APIs (`cacheComponents: true` in `next.config.ts`, Next.js 16.5). Anything not decided yet is marked **TBD**.

---

## 1. Rules

1. **Reads happen in Server Components** that call `lib/` read helpers, which query MongoDB directly.
2. **Never `fetch` our own API routes** from a Server Component. It adds an HTTP hop, loses types, and skips the session check. `app/api/` is only for webhooks and callbacks (`routing.md` §6).
3. **Every query is scoped:**
   - private data by the **signed-in user's id** (`requireUserId()`)
   - the public profile by **handle**
4. **Private user data is uncached** by default.
5. **Only public data is cached**, with `use cache` + `cacheLife` + `cacheTag`, and invalidated by tag after every mutation that changes it.
6. **Client Components never query the database.** They get data as props from a Server Component.

## 2. Read helpers

```
lib/db/queries/
  links.ts        # private: getMyLinks(), getMyProfile()   (scoped by userId, uncached)
  profile.ts      # public:  getPublicProfile(handle)       (scoped by handle, cached)
```

- Server-only, like the rest of `lib/db/` (`import 'server-only'`).
- Each helper calls `connectDB()` itself.
- They return **plain, serializable objects**: `.lean()` plus mapping `_id` → `id: string`. Never return Mongoose documents. They can't be passed to Client Components or stored by `use cache`.
- They return only the fields the UI needs (a DTO), never the whole document.

## 3. Private data: uncached, scoped by user id

```ts
// lib/db/queries/links.ts
import 'server-only';

import { requireUserId } from '@/lib/auth/session';
import { connectDB } from '@/lib/db/connect';
import { LinkModel } from '@/lib/db/models/link';

export async function getMyLinks() {
  const userId = await requireUserId(); // identity comes from the session, never from an argument
  await connectDB();
  const links = await LinkModel.find({ userId }).sort({ order: 1 }).lean();
  return links.map((l) => ({ id: String(l._id), title: l.title, url: l.url }));
}
```

- **No `use cache`.** The helper reads the session (`cookies()`), and runtime APIs aren't allowed inside `use cache` anyway, so private data runs fresh on every request.
- Because it reads the session, the component that calls it must sit inside `<Suspense>` (or under a `loading.tsx`). Otherwise Cache Components fails the build with a "blocking route" error. Keep the Suspense boundary close to the data, so the dashboard shell still streams first.
- Don't pass `userId` into a read helper. Take it from `requireUserId()` inside the helper, so it's impossible to read someone else's data by passing the wrong id.
- Caching private data (`use cache: private`, or `use cache` with `userId` as an argument): **TBD**, only once there's a measured need.

## 4. Public data: cached, scoped by handle

```ts
// lib/db/queries/profile.ts
import 'server-only';

import { cacheLife, cacheTag } from 'next/cache';

import { connectDB } from '@/lib/db/connect';
import { LinkModel } from '@/lib/db/models/link';
import { UserModel } from '@/lib/db/models/user';
import { profileTags } from '@/lib/db/cache-tags';

export async function getPublicProfile(handle: string) {
  'use cache';
  cacheLife('hours'); // decided: updateTag clears it on every change; this bounds the rest
  cacheTag(profileTags.handle(handle));

  await connectDB();
  const user = await UserModel.findOne({ handle }).lean();
  if (!user) return null; // the page calls notFound()

  cacheTag(profileTags.user(String(user._id)));
  // Newest first, like the dashboard. visible / order filters: TBD (fields don't exist yet)
  const links = await LinkModel.find({ userId: user._id }).sort({ createdAt: -1 }).lean();

  return {
    handle: user.handle,
    // public profile fields only (TBD): name, bio, avatar
    links: links.map((l) => ({ id: String(l._id), title: l.title, url: l.url })),
  };
}
```

- **404 status:** `notFound()` runs inside `<Suspense>`, after the prerendered shell is sent, so the not-found UI is served with HTTP **200** plus `<meta name="robots" content="noindex">` (Next.js streaming behavior). A real 404 status would need a handle lookup in `proxy.ts`; not done.
- The handle comes from `params`, which is a runtime API. Read it in the page, inside `<Suspense>`, validate it with `handleSchema` (`errors-and-validation.md` §2), and pass it into `getPublicProfile`. The handle becomes part of the cache key.
- Return only public fields. Anything in a cached result can be served to any visitor.
- `null` is cached too. Creating that handle must invalidate `handle:<handle>` (§5), or the profile keeps returning 404.
- Default in-memory cache: entries may not survive across serverless instances (fine; it just means more cache misses). Durable caching with `use cache: remote` is **TBD**.

## 5. Cache tags and invalidation

```ts
// lib/db/cache-tags.ts — one place for tag names
export const profileTags = {
  handle: (handle: string) => `handle:${handle}`,
  user: (userId: string) => `user:${userId}`,
};
```

- Tags use stable identifiers (handle, ObjectId), never personal data. Tag values are stored in plain text.
- Use the `profileTags` helpers rather than writing tag strings by hand.

**After a mutation**, in the same Server Action, after the write succeeds:

| Change | Call |
|---|---|
| Link created, edited, deleted, reordered, shown or hidden | `updateTag(profileTags.user(userId))` |
| Profile fields changed | `updateTag(profileTags.user(userId))` |
| Handle claimed or changed | `updateTag(profileTags.user(userId))` + `updateTag(profileTags.handle(oldHandle))` + `updateTag(profileTags.handle(newHandle))` |
| Private data only (nothing public changed) | `refresh()`, which re-renders the current route without touching caches |

- **Server Actions use `updateTag`.** It expires the tag immediately (the owner sees their change straight away) and re-renders the calling route, so the uncached dashboard data refreshes too.
- **Route Handlers (webhooks) use `revalidateTag(tag, 'max')`.** `updateTag` only works in Server Actions. `revalidateTag` needs the second argument in Next.js 16; the one-argument form is deprecated.
- Prefer tags over `revalidatePath`. Use `revalidatePath` only when no tag fits.
- Invalidate only **after** a successful write, and never when returning a validation failure.

```ts
'use server';
export async function deleteLink(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const userId = await requireUserId();
  const id = objectIdSchema.safeParse(formData.get('id'));
  if (!id.success) return { ok: false, formError: 'Link not found' };

  await connectDB();
  const { deletedCount } = await LinkModel.deleteOne({ _id: id.data, userId });
  if (deletedCount === 0) return { ok: false, formError: 'Link not found' };

  updateTag(profileTags.user(userId)); // public profile + current route refresh
  return { ok: true, data: undefined };
}
```

## 6. Client Components get data as props

```tsx
// app/(dashboard)/dashboard/page.tsx — Server Component
export default function DashboardPage() {
  return (
    <Suspense fallback={<LinkListSkeleton />}>
      <LinkListLoader />
    </Suspense>
  );
}

async function LinkListLoader() {
  const links = await getMyLinks();
  return <LinkList links={links} />; // LinkList is a Client Component: it gets plain props only
}
```

- Client Components import neither `lib/db` nor `lib/auth`. `server-only` makes that a build error.
- Pass only what the component renders. Everything in props is sent to the browser.
- Client Components change data through Server Actions (`errors-and-validation.md` §3), never with `fetch` to our own API.
- Live updates without a server round-trip (the dashboard's phone preview) come from client state derived from the initial props. They are not a second data source.

## 7. TBD

| Item | Status |
|---|---|
| `cacheLife` profile for public profiles | Decided: `hours` (`lib/db/queries/profile.ts`) |
| Durable caching (`use cache: remote`) | TBD |
| Caching any private data | TBD (uncached by default) |
| Link `visible` / `order` fields | TBD (`database.md` §4) |
| `generateStaticParams` for popular profiles | TBD |
