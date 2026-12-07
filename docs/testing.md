# Linkbase — Testing

How Linkbase is tested: Vitest unit tests for pure code, and Playwright MCP QA for everything that runs in the app. For validation schemas see `errors-and-validation.md`; for Server Actions see `data-mutations.md`; for env variables see `security.md`. Anything not decided yet is marked **TBD**.

> Installed: `vitest` 5 (`npm run test`), configured in `vitest.config.ts`. QA runs through the `run-qa-suite` skill (`.claude/skills/run-qa-suite/SKILL.md`).

---

## 1. Two layers

| Layer | Tool | What it covers | Where it lives |
|---|---|---|---|
| **Unit** | Vitest | Pure functions and Zod schemas | `*.test.ts` next to the file under test |
| **End-to-end QA** | Playwright MCP, driven by the `run-qa-suite` skill | Pages, forms, auth, Server Actions, the real database | Nothing committed: the skill drives the browser |

If code needs a database, a session, a request or a browser to run, it is not a unit test. It belongs in QA.

## 2. Unit tests (Vitest)

### What to unit test

- **Zod schemas** in `lib/validation/`: valid input passes, every rule rejects what it should, and the error message is the one the form shows.
- **Pure functions**: helpers that take input and return output with no I/O (formatting, parsing, `validationFailure()` in `lib/validation/result.ts`, …).

### What not to unit test

- Server Actions, queries, Mongoose models, `proxy.ts`, NextAuth config and anything that reads the session: these go through QA (§3).
- React components and pages: covered by QA. Component unit tests are **TBD**.
- Don't mock the database, NextAuth or Next.js APIs to force server code into a unit test.

### File placement and naming

The test sits next to the file it tests, with the same name plus `.test.ts`:

```
lib/validation/
  handle.ts
  handle.test.ts
  link.ts
  link.test.ts
```

No `__tests__/` or `tests/` folders.

### Example

```ts
// lib/validation/link.test.ts
import { describe, expect, it } from 'vitest';

import { linkInputSchema } from './link';

describe('linkInputSchema', () => {
  it('accepts an https link', () => {
    const result = linkInputSchema.safeParse({ title: 'Blog', url: 'https://example.com' });
    expect(result.success).toBe(true);
  });

  it('rejects a javascript: url', () => {
    const result = linkInputSchema.safeParse({ title: 'Bad', url: 'javascript:alert(1)' });
    expect(result.success).toBe(false);
  });
});
```

Unit tests follow `coding-standards.md` like any other code (strict TypeScript, no `any`, no bare `@ts-ignore`).

Vitest config lives in `vitest.config.ts`: `node` environment, `include: ['**/*.test.ts']`, and `resolve.tsconfigPaths: true` so the `@/` alias works. Check the current Vitest docs before changing it.

## 3. End-to-end QA (Playwright MCP)

QA is run by Claude through the **Playwright MCP** server, driven by the **`run-qa-suite`** skill. The skill opens the app in a browser, clicks through the flows and checks the results.

- **No `e2e/` folder, no `playwright.config.ts`, no committed `.spec.ts` files.** Don't add `@playwright/test` as a dependency.
- The scenarios come from the **QA Scenarios** section of `plans/<branch>.md` and cover happy path, auth boundary, validation and edge cases. The skill fixes failures in code and re-runs, with at most 3 attempts on the same failure.

### Server Actions are tested through QA, not mocked

Server Actions are tested by using the real UI against the real (test) database: submit the form, then check what the page shows and what was stored. Never mock `requireUserId()`, Zod, Mongoose or `updateTag` to test an action in isolation.

Each action's QA should cover at least:

- the happy path (the write happens and the UI updates)
- a validation failure (the inline field error from `ActionResult` appears)
- scoping: a user cannot change another user's data (`database.md` §5)

### Test database

QA runs against a **separate test database**, never the dev or prod database.

- Connection string: `MONGODB_URI_TEST` in `.env.test`.
- `.env.test` is git-ignored by the existing `.env*` rule in `.gitignore`. Add `MONGODB_URI_TEST=` to `.env.example` (with a comment) in the same change that first uses it (`security.md`).
- Never point QA at `MONGODB_URI`. If `MONGODB_URI_TEST` is not set, QA must stop, not fall back to another database.
- The skill starts `next dev` on port 3000 with `MONGODB_URI` overridden by `MONGODB_URI_TEST` in the process environment (it wins over `.env.local`). It refuses a URI with no database name or one that names the dev database.

## 4. Independence

Every test, unit or QA, is independent:

- **No shared state.** A test creates the data it needs (its own user, handle, links) and does not rely on data left by another test.
- **No order dependencies.** Any test must pass when run alone, first, last or in any order.
- **No shared accounts.** Each QA scenario signs up or signs in as its own user, with a unique handle.
- Unit tests don't keep module-level mutable state between cases.

The test database is reset before every QA scenario: every collection is emptied (documents deleted, indexes kept).

## 5. Before opening a PR

- Unit tests pass (`npm run test`), plus `npm run lint` and `npx tsc --noEmit`.
- For a feature that touches pages or Server Actions, run the `run-qa-suite` skill and note the result under "How it was tested" in the PR (`git-conventions.md`).
