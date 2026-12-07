# Linkbase — Database

Data layer: **MongoDB** through **Mongoose**. For folder structure and naming see `architecture.md`. Anything not decided yet is marked **TBD**.

---

## 1. What Mongoose owns

| Concern | Handled by |
|---|---|
| Schema (shape of each document) | Mongoose `Schema` in `lib/db/models/` |
| Validation | Schema validators (`required`, `match`, `minlength`, …), run on save and on update queries with `runValidators: true` |
| Connection pooling | The MongoDB driver under Mongoose (default `maxPoolSize` 100) |
| Connection lifecycle | One cached connection from `lib/db/` (§3) |

## 2. Files

```
lib/db/
  connect.ts            # connectDB(): the single cached connection
  models/
    user.ts             # User model
    link.ts             # Link model
```

- Everything under `lib/db/` is **server-only**. Import it from Server Components, Server Actions and route handlers, never from a Client Component.
- File names are kebab-case and model names are PascalCase (`architecture.md` §3).
- Connection string: `MONGODB_URI` in `.env.local` (not committed).

## 3. Connection: one cached connection

Every Server Action and server-side read calls `await connectDB()` before its first query. The helper caches the connection promise on `globalThis`:

- **Development:** hot reload re-runs modules, but `globalThis` survives, so reloads reuse the connection instead of opening a new pool each time.
- **Production:** each server instance connects once, and every request on that instance shares the same pool.

```ts
// lib/db/connect.ts
import mongoose from 'mongoose';

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error('MONGODB_URI is not set');

const cached = globalThis as typeof globalThis & {
  mongoose?: Promise<typeof mongoose>;
};

export async function connectDB() {
  // Cache the promise, not the result, so concurrent first calls share one connect.
  cached.mongoose ??= mongoose.connect(uri!, { bufferCommands: false });
  try {
    return await cached.mongoose;
  } catch (err) {
    cached.mongoose = undefined; // let the next call retry
    throw new Error('Failed to connect to MongoDB', { cause: err });
  }
}
```

`bufferCommands: false` makes a query fail straight away if there is no connection, rather than hanging until `bufferTimeoutMS` runs out. Pool size and timeouts stay at the driver defaults until there is a reason to change them (**TBD**).

## 4. Schema rules

Every schema uses:

- **`strict: true`**: fields not in the schema are dropped on write. (This is Mongoose's default; set it anyway so the intent is visible.)
- **`strictQuery: 'throw'`**: a query filter on a path that is not in the schema throws. Don't use `strictQuery: true`. It silently removes unknown paths, so a typo such as `{ userID: id }` would become `{}` and match **every user's** documents.
- **`timestamps: true`**: adds `createdAt` and `updatedAt`.
- **Indexes on `userId` and `handle`**, declared with `schema.index()` so all of a model's indexes are in one place.
- **Re-registration guard**: `models.X ?? model('X', schema)`, so hot reload doesn't throw `OverwriteModelError`.

```ts
// lib/db/models/user.ts
import { Schema, model, models, type InferSchemaType, type Model } from 'mongoose';

const userSchema = new Schema(
  {
    email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
    passwordHash: { type: String, required: true, select: false }, // scrypt, lib/auth/password.ts
    // Chosen at onboarding, not at signup, so it's optional until then.
    handle: {
      type: String,
      lowercase: true,
      trim: true,
      minlength: 3,
      maxlength: 30,
      match: /^[a-z0-9_-]+$/, // rules from ui.md (onboarding)
    },
    // other profile fields: TBD
  },
  { strict: true, strictQuery: 'throw', timestamps: true },
);

userSchema.index({ email: 1 }, { unique: true });
// Partial: only users who have picked a handle take part in the uniqueness check.
userSchema.index(
  { handle: 1 },
  { unique: true, partialFilterExpression: { handle: { $type: 'string' } } },
);

export type User = InferSchemaType<typeof userSchema>;
export const UserModel: Model<User> =
  (models.User as Model<User> | undefined) ?? model<User>('User', userSchema);
```

```ts
// lib/db/models/link.ts
import { Schema, model, models, type InferSchemaType } from 'mongoose';

const linkSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    url: { type: String, required: true, trim: true }, // http(s) only, checked by linkInputSchema
    // visibility, order: TBD (see ui.md LinkRow)
  },
  { strict: true, strictQuery: 'throw', timestamps: true },
);

// Serves every owner-scoped query and the dashboard's newest-first list.
linkSchema.index({ userId: 1, createdAt: -1 });

export type Link = InferSchemaType<typeof linkSchema>;
export const LinkModel = models.Link ?? model('Link', linkSchema);
```

Shared types that are not tied to one model go in `lib/types/`.

## 5. Ownership: every query is scoped to the signed-in user

A user can only read or change their own data. Each query a user triggers includes the signed-in user's id in its filter:

1. Get the user id from the session on the server with `requireUserId()` (`auth.md` §5). Never take it from form data, params or the request body.
2. Put that id in the filter of every query: `{ userId }` for user-owned collections, `{ _id: userId }` for the user's own User document.
3. Find documents by id together with the owner: `findOne({ _id: linkId, userId })`, `updateOne({ _id: linkId, userId }, …)`, `deleteOne({ _id: linkId, userId })`. Don't use `findById`, `findByIdAndUpdate` or `findByIdAndDelete`, because they skip the owner check.
4. Never let client input set `userId`. Set it on the server when creating a document, and leave it out of the fields an update accepts.
5. If a scoped query matches nothing, treat it as "not found" and return it as an `ActionResult` (`errors-and-validation.md` §3). Don't reveal whether the document exists for another user.
6. Validate ids with `objectIdSchema` before querying (`errors-and-validation.md` §2). A malformed id would otherwise make Mongoose throw a `CastError`.

```ts
'use server';
// Server Actions are verb-first (architecture.md §3)
export async function deleteLink(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const userId = await requireUserId(); // lib/auth/session.ts, see auth.md §5
  const id = objectIdSchema.safeParse(formData.get('id'));
  if (!id.success) return { ok: false, formError: 'Link not found' };
  await connectDB();
  const { deletedCount } = await LinkModel.deleteOne({ _id: id.data, userId });
  if (deletedCount === 0) return { ok: false, formError: 'Link not found' };
  return { ok: true, data: undefined };
}
```

**Public profile (`/user/[handle]`)** is the only read that is not scoped to the signed-in user: anyone can view a profile. It is **read-only**. Look up the User by `handle`, then read that user's links by its `_id`, return only public fields and visible links, and never write. This lives in the cached read helper `getPublicProfile(handle)`; see `data-fetching.md` §4.

Read helpers (`lib/db/queries/`) and cache invalidation after a write (`updateTag`) are covered in `data-fetching.md`.

## 6. TBD

| Item | Status |
|---|---|
| Full field lists for User and Link | User: `email`, `passwordHash`, `handle` decided (auth); profile fields TBD. Link: `userId`, `title`, `url` decided (dashboard); visibility and order TBD |
| Pool size and timeout tuning | TBD (driver defaults) |
| Index creation in production (`autoIndex` on or off) | TBD |
