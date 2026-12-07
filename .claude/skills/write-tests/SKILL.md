---
name: write-tests
description: Write the unit tests for a Linkbase feature following docs/testing.md. Use this whenever the user asks to write, add or create tests for a feature, branch, schema or function (e.g. "write tests for this", "add tests for the onboarding feature", "cover the handle schema with tests", "now the tests"), including right after create-feature finishes. Reads testing.md first, writes Vitest *.test.ts files next to the code they test, writes tests only (does not run them, no QA, no commit), then reports in 2–3 lines and hands back.
---

# write-tests

Run this when the user asks for tests. It writes unit tests and nothing else.

## 1. Read testing.md first

Before anything else, read `docs/testing.md`. It decides what gets a unit test, where the file goes, how it's named and how it's written. Follow it over anything in this skill or in your training data.

Also read `docs/coding-standards.md` (tests follow it like any other code), and `docs/errors-and-validation.md` when testing Zod schemas.

Values the docs mark **TBD** stay TBD: ask, don't guess.

## 2. Find the feature's code

1. Get the branch: `git branch --show-current`.
2. If `plans/<branch-name>.md` exists, read it: its **Files** table lists what the feature added.
3. Check the changes on the branch: `git diff main...HEAD --name-only` and `git status`.
4. If the user named a specific file, schema or function, test that.

From those files, pick only what `testing.md` says gets a unit test (pure functions and Zod schemas). Skip everything it sends to QA instead (Server Actions, queries, models, `proxy.ts`, auth, components, pages). If nothing in the feature qualifies, say so and stop.

## 3. Check Vitest is set up

If `vitest` is not in `package.json`, or there's no `test` script, **stop and ask** before adding the dependency or any Vitest config (the config is TBD in `testing.md`). Don't install anything without the user's OK.

## 4. Pull live library docs (Context7)

Follow **Live Docs (Context7)** in `CLAUDE.md`: look up Vitest (and Zod, when testing schemas) with Context7, passing the version from `package.json`. If Context7 has nothing for a library, tell the user which parts you couldn't check before going on.

## 5. Write the tests

- One `*.test.ts` file next to the file it tests, same name plus `.test.ts` (`lib/validation/link.ts` → `lib/validation/link.test.ts`). No `__tests__/` or `tests/` folders.
- For each schema: valid input passes, every rule rejects what it should, and the error message matches what the form shows.
- For each pure function: the normal cases, the edge cases and the error cases.
- Every test is independent: it builds its own input, shares no mutable state, and passes alone or in any order.
- No mocks of the database, NextAuth or Next.js APIs. If code needs them, it belongs in QA, not here.
- If a test reveals what looks like a bug in the feature code, don't fix the code. Write the test for the intended behavior and report the issue.
- Type-check what you wrote with `npx tsc --noEmit` and `npm run lint`, and fix what they report in your test files.

## 6. Do not

- Run the tests (`vitest`, `npm run test`).
- Run QA or the `run-qa-suite` skill.
- Edit the feature's source code or the plan file.
- Commit, push, or open a PR.

## 7. Stop and hand back

When the tests are written, stop. Report in **2–3 lines**: which test files were added and what they cover, plus any open item (e.g. Vitest needs installing, or a suspected bug a test exposed). Then hand back. Don't run the tests or QA on your own.
