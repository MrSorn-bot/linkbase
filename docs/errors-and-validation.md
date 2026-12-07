# Linkbase — Errors & Validation

How input is validated and how errors travel from the server to the user. For Server Action structure see `auth.md` §5; for queries see `database.md`. Anything not decided yet is marked **TBD**.

> Installed: `zod` 4. `ActionResult` lives in `lib/types/action-result.ts`, `validationFailure()` in `lib/validation/result.ts`, and the auth schemas in `lib/validation/auth.ts`.

---

## 1. Two kinds of failure

| Kind | Examples | How it travels | Where the user sees it |
|---|---|---|---|
| **Expected**: the user can fix it | Invalid field, handle taken, link not found or not theirs | **Returned** as a typed `ActionResult` (§3). Never thrown. | Inline, next to the field or at the top of the form |
| **Unexpected**: a bug or outage | Database down, programming error, missing session after the proxy let the request through | **Thrown** as an `Error`, after logging (§5) | The nearest `error.tsx` |

The rule of thumb: if the right response is "change your input", return it. If it's "something broke", throw it.

## 2. Validate at the Server Action boundary with Zod

Every Server Action validates **all** of its input with Zod before touching the database. That includes ids, hidden fields, and values the UI "can't" send. TypeScript types disappear at runtime, and anyone can POST to an action.

Order inside every action:

1. `requireUserId()`: identity (`auth.md` §5)
2. `schema.safeParse(input)`: on failure, return the field errors
3. `connectDB()` and the query scoped by `userId` (`database.md` §5)

### Shared schemas: `lib/validation/`

```
lib/validation/
  link.ts         # linkInputSchema (title + url), LINK_TITLE_MAX
  handle.ts       # handleSchema (onboarding rules from ui.md)
  object-id.ts    # objectIdSchema
```

- File names are kebab-case and schemas are camelCase with a `Schema` suffix. Derive types with `z.infer` instead of writing them twice.
- `lib/validation/` **must not import server-only code** (`lib/db`, `lib/auth`), so Client Components can reuse the same schema for instant feedback. The server check is still required; client checks only improve the UX.
- Mongoose validators (`database.md` §4) are the last line of defense, not the main validation.

```ts
// lib/validation/object-id.ts
import { z } from 'zod';

// Validate ids up front: a malformed id would otherwise make Mongoose throw a CastError (an unexpected error).
export const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, { error: 'Invalid id' });
```

```ts
// lib/validation/link.ts
import { z } from 'zod';

export const linkInputSchema = z.object({
  title: z
    .string({ error: 'Enter a title' })
    .trim()
    .min(1, { error: 'Enter a title' })
    .max(100, { error: 'Keep the title to 100 characters or fewer' }),
  // http(s) only, with a real domain: blocks javascript: and data: URLs on the public profile
  url: z
    .string({ error: 'Enter a URL' })
    .trim()
    .min(1, { error: 'Enter a URL' })
    .pipe(z.url({ protocol: /^https?$/, hostname: z.regexes.domain, error: 'Enter a valid http or https URL' })),
});

export type LinkInput = z.infer<typeof linkInputSchema>;
```

- `z.object` **strips unknown keys**, so a client-sent `userId` never reaches the database. Never add `userId` to an input schema.
- With `FormData`, parse `Object.fromEntries(formData)`. Checkboxes and numbers arrive as strings, so use `z.coerce` / `z.stringbool()` where needed.

## 3. Typed result object

```ts
// lib/types/action-result.ts
export type ActionResult<TData = void, TField extends string = string> =
  | { ok: true; data: TData }
  | {
      ok: false;
      fieldErrors?: Partial<Record<TField, string[]>>; // shown under each field
      formError?: string;                              // shown above the form
    };
```

```ts
// lib/validation/result.ts
import { z } from 'zod';

import type { ActionResult } from '@/lib/types/action-result';

export function validationFailure<T extends z.ZodObject>(
  error: z.ZodError<z.infer<T>>,
): ActionResult<never, Extract<keyof z.infer<T>, string>> {
  const { fieldErrors, formErrors } = z.flattenError(error);
  return { ok: false, fieldErrors, formError: formErrors[0] };
}
```

Messages in `fieldErrors` and `formError` are written for the user: our own Zod messages or fixed strings. Never put `err.message` from a caught exception in a result.

### Action

```ts
'use server';
export async function updateLink(
  _prev: ActionResult<void, keyof LinkInput> | null,
  formData: FormData,
): Promise<ActionResult<void, keyof LinkInput>> {
  const userId = await requireUserId();

  const id = objectIdSchema.safeParse(formData.get('id'));
  if (!id.success) return { ok: false, formError: 'Link not found' };

  const parsed = linkInputSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return validationFailure(parsed.error);

  await connectDB();
  const res = await LinkModel.updateOne({ _id: id.data, userId }, { $set: parsed.data });
  if (res.matchedCount === 0) return { ok: false, formError: 'Link not found' }; // expected: stale or not theirs

  return { ok: true, data: undefined };
}
```

Uniqueness (for example a taken handle) is also an expected error. Check it before writing, and also catch MongoDB duplicate-key error `11000` on the write, because two users can claim the same handle at the same moment. Both cases return `fieldErrors.handle`. Rethrow any other database error.

### Form

```tsx
'use client';
export function EditLinkForm({ link }: EditLinkFormProps) {
  const [state, formAction, pending] = useActionState(updateLink, null);
  const errors = state?.ok === false ? state.fieldErrors : undefined;

  return (
    <form action={formAction}>
      {state?.ok === false && state.formError && <p role="alert">{state.formError}</p>}
      <Input
        name="title"
        defaultValue={link.title}
        aria-invalid={!!errors?.title}
        aria-describedby={errors?.title ? 'title-error' : undefined}
      />
      {errors?.title && <p id="title-error">{errors.title[0]}</p>}
      {/* … */}
    </form>
  );
}
```

Use `aria-invalid` + `aria-describedby` on each field, as `ui.md` requires.

## 4. Unexpected errors: throw, and let `error.tsx` catch them

- Don't catch an error you can't handle. Let it propagate to the nearest `error.tsx` (`routing.md` §5).
- When you do catch to add context, log it and **rethrow** a new `Error` with the original as `cause` (`coding-standards.md` §6). Never swallow it and never turn it into an `ActionResult`.
- `notFound()` and `redirect()` work by throwing. Don't wrap them in a `try`/`catch` that swallows errors.

```ts
try {
  await LinkModel.updateOne({ _id: id, userId }, { $set: data });
} catch (err) {
  logError('updateLink', err, { userId, linkId: id });
  throw new Error('updateLink failed', { cause: err });
}
```

## 5. Logging

Log on the **server**, where the full error exists. Each log entry includes:

- **Where:** the action or route name (`updateLink`, `/user/[handle]`)
- **Who and what:** `userId` and the entity ids involved (`linkId`, `handle`)
- **The error:** message, stack and `cause`
- **The digest**, when available. Next.js attaches it to errors from Server Components and Server Actions, and `error.tsx` can show it as a reference code.

Never log secrets or sensitive values: passwords, tokens, session cookies, `AUTH_SECRET`, `MONGODB_URI`, or whole `FormData` / request bodies. Log ids, not content.

Logging library and destination: **TBD** (`console.error` with a structured object until then). An `instrumentation.ts` with `onRequestError` can collect uncaught server errors in one place (**TBD**).

## 6. Never expose raw errors to the client

- **Results:** only user-facing strings (§3). Never `err.message`, `err.stack`, MongoDB error text, or Zod internals beyond our own messages.
- **`error.tsx`:** show fixed copy ("Something went wrong"), a **Try again** button (`retry()`), and optionally `error.digest` as a reference code. Never render `error.message` or `error.stack`. In production Next.js already replaces Server Component and Server Action error messages with a generic message plus `digest`, but a value thrown inside a Client Component reaches `error.tsx` unchanged, so don't rely on that masking.
- **Route Handlers (`app/api/`):** return a status code and a generic body (`{ error: 'Invalid signature' }`). Never serialize a caught error into the response.
- **Not found vs forbidden:** return the same "not found" for a document that doesn't exist and one owned by someone else (`database.md` §5).

## 7. TBD

| Item | Status |
|---|---|
| Logging library, destination, and `instrumentation.ts` | TBD |
| Exact field limits (title length, URL length) | TBD |
| Showing `error.digest` to users as a support code | TBD |
| Error UI design for `error.tsx` / `global-error.tsx` | TBD |
