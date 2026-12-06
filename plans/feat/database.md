# Plan: MongoDB connection (Mongoose)

## Goal
The app has one cached, server-only MongoDB connection, `connectDB()` in `lib/db/connect.ts`, ready for the auth and links features to use. It reads `MONGODB_URI` and fails fast with a clear error if the variable is missing or the database can't be reached. This feature adds no models, pages or UI.

## Context
- `docs/database.md` §3 defines the connection exactly (promise cached on `globalThis`, `bufferCommands: false`, retry after a failed connect). Nothing is built yet: `mongoose` isn't installed and there's no `lib/`.
- `.env.local` already exists with an empty `MONGODB_URI=` line (you fill it in; the hook blocks me from editing it). There's no `.env.example`, and `.gitignore`'s `.env*` rule would hide one.
- Your decisions: this goes on a new `feat/database` branch from `main` (so `feat/auth` is left for auth), and the scope is **connection only**. The User and Link models come with the auth and links features.

## Docs followed
- `docs/database.md`: §2 files (`lib/db/connect.ts`, server-only, `MONGODB_URI` in `.env.local`); §3 the `connectDB()` code and caching rules; pool size and timeouts stay at driver defaults (TBD).
- `docs/architecture.md`: `lib/db/` is server-only. Guard it with `import 'server-only'` (that package isn't installed yet). File names are kebab-case.
- `docs/security.md`: §1 secrets only in env, a committed `.env.example` with a comment per variable, `!.env.example` after `.env*` in `.gitignore`, and fail fast when a required secret is missing.
- `docs/coding-standards.md`: async/await with try/catch, throw `Error` with `cause`, no `any`.

## Files
| Action | Path | Purpose |
| --- | --- | --- |
| Edit | `package.json` | Add `mongoose` and `server-only` |
| Create | `lib/db/connect.ts` | `import 'server-only'` + `connectDB()` exactly as `database.md` §3 |
| Create | `.env.example` | `MONGODB_URI=` and `AUTH_SECRET=` with comments, as in `security.md` §1 |
| Edit | `.gitignore` | Add `!.env.example` right after `.env*` |
| Edit | `docs/database.md` | Drop the "`mongoose` is not installed yet" note |
| Edit | `docs/architecture.md` | Drop "(the `server-only` package is not installed yet)" |

## Steps
1. Once approved: `git switch main && git switch -c feat/database`, then save this plan as `plans/feat/database.md`. (`feat/auth` is empty and stays local for later.)
2. Look up current docs (CLAUDE.md "Live Docs"): Mongoose (`connect` options, `bufferCommands`, TypeScript types) via Context7 for the installed version. Check the `server-only` usage in the bundled Next.js docs.
3. `npm install mongoose server-only`.
4. Write `lib/db/connect.ts` from `database.md` §3, adding `import 'server-only'` at the top.
5. Add `.env.example`, the `.gitignore` exception, and the two doc line updates.
6. Run `npx tsc --noEmit`, `npm run lint` and `npm run build`. The build doesn't import `lib/db` yet, so it must still pass even without a URI.

## Open questions
- **Where `connectDB()` gets first used and tested against a real database:** nothing calls it in this feature. The first real call comes with auth or the links feature. Checking the connection now needs a one-off script that isn't committed (see QA).
- **Production `MONGODB_URI`, pool size and timeouts, and `autoIndex`:** TBD in the docs. Left at driver defaults, and not configured here.

## QA Scenarios
- **Happy path:** With a valid `MONGODB_URI` in `.env.local`, a one-off server script calls `connectDB()` twice → both resolve to the same connection (`readyState` 1), and only one connection is opened.
- **Auth boundary (server-only):** A Client Component (`'use client'`) imports `@/lib/db/connect` → `next build` fails with the `server-only` error, so the URI can't reach the browser.
- **Validation:** `MONGODB_URI` is empty and something imports `lib/db/connect.ts` → it throws `Error: MONGODB_URI is not set` straight away.
- **Edge case:** `MONGODB_URI` points at an unreachable host → `connectDB()` rejects with `Failed to connect to MongoDB` (original error in `cause`). Fix the URI, and the next call connects instead of reusing the failed promise.
- **Edge case:** `git status` after filling in `.env.local` → `.env.local` isn't listed, and `.env.example` is tracked.

## Verification
- `npx tsc --noEmit`, `npm run lint` and `npm run build` all pass.
- Run the QA scenarios above with the user's real `MONGODB_URI` (that's `run-qa-suite`'s job, not part of the build).
