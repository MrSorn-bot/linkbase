# Linkbase — Coding Standards

Rules for writing code in this repo. For where files go and how they are named, see `architecture.md`.

---

## 1. Tooling

| Tool | Setup | Status |
|---|---|---|
| TypeScript | `strict: true` in `tsconfig.json` | On |
| ESLint | Next.js config: `eslint-config-next/core-web-vitals` + `eslint-config-next/typescript` in `eslint.config.mjs` | On (`npm run lint`) |
| Prettier | Formats all code. Add `eslint-config-prettier/flat` last in `eslint.config.mjs` so ESLint doesn't fight Prettier over formatting. | **Not installed yet**: `npm i -D prettier eslint-config-prettier`. Prettier options: **TBD** (defaults until decided). |

Code must pass `npm run lint` and type-check (`npx tsc --noEmit`) with no errors.

## 2. TypeScript

- Strict mode stays on. Don't loosen any strict flag in `tsconfig.json`.
- **No `any`.** Use a real type, a generic, or `unknown` narrowed with a type guard.
- **No `@ts-ignore` without a comment saying why.** Prefer `@ts-expect-error`, which fails once the error it hides is gone:

  ```ts
  // @ts-expect-error -- library types miss the `foo` option (v1.2); remove after upgrading
  lib.init({ foo: true });
  ```

## 3. Imports

Three groups, in this order, with a blank line between groups:

1. **External packages:** `react`, `next/*`, `mongoose`, `next-auth`, …
2. **Project alias:** `@/lib/...`, `@/components/...`
3. **Relative:** `./...`, `../...`

```ts
import { Schema, model, models } from 'mongoose';
import { notFound } from 'next/navigation';

import { connectDB } from '@/lib/db/connect';
import { Button } from '@/components/ui/button';

import { LinkList } from './link-list';
```

Use the `@/` alias rather than long `../../` chains. Keep relative imports for files in the same feature folder.

## 4. Components

- Write components as **function declarations**, with a named Props type:

  ```tsx
  type LinkRowProps = {
    title: string;
    url: string;
    onDelete?: () => void;
  };

  export function LinkRow({ title, url, onDelete }: LinkRowProps) {
    // ...
  }
  ```

  Don't write `const LinkRow = () => …` and don't use `React.FC`.
- **Named exports only.** `export default` is allowed only where Next.js requires it:
  - Route files: `page.tsx`, `layout.tsx`, `template.tsx`, `loading.tsx`, `error.tsx`, `global-error.tsx`, `not-found.tsx`, `default.tsx`
  - Metadata files: `opengraph-image.tsx`, `icon.tsx`, `sitemap.ts`, `robots.ts`, …
  - Tool config files that expect it: `next.config.ts`, `eslint.config.mjs`

  `route.ts` (`GET`, `POST`, …) and `proxy.ts` (`proxy`) use named exports even though they are framework files.

## 5. Async code

- Always use **`async`/`await`**. No `.then()` / `.catch()` chains.
- Handle failures with `try`/`catch` around the `await`.
- Run independent work in parallel with `await Promise.all([...])`, not one `await` after another.

```ts
// ✗
getUser(id).then((u) => getLinks(u.id)).catch(handle);

// ✓
try {
  const user = await getUser(id);
  const links = await getLinks(user.id);
} catch (err) {
  handle(err);
}
```

## 6. Errors

- Throw **`Error` objects** (or subclasses) only. Never throw a string or a plain object:

  ```ts
  throw 'Link not found';             // ✗
  throw new Error('Link not found');  // ✓
  ```

- To wrap an error, keep the original as `cause`: `throw new Error('Failed to save link', { cause: err })`.
- A `catch` variable is `unknown`. Narrow it (`err instanceof Error`) before reading its properties.

## 7. Enforcing with ESLint (suggested, not yet configured)

| Rule | Covers |
|---|---|
| `@typescript-eslint/no-explicit-any: 'error'` | §2 no `any` |
| `@typescript-eslint/ban-ts-comment` with `'ts-ignore': 'allow-with-description'` | §2 `@ts-ignore` needs a reason |
| `import/order` with groups `external` → `internal` (`@/**`) → `parent`/`sibling`, `newlines-between: 'always'` | §3 import order |
| `import/no-default-export`, turned off for the route, metadata and config files in §4 | §4 named exports |
| `no-throw-literal` (or `@typescript-eslint/only-throw-error` once typed linting is on) | §6 errors |

`eslint-plugin-import` already comes with `eslint-config-next`. Adding these rules to `eslint.config.mjs` is **TBD**.
