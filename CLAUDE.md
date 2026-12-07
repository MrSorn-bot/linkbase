# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Project

Linkbase is a link-in-bio app built with Next.js. The code is still the Create Next App starter (`app/layout.tsx`, `app/page.tsx`). The product is described in `docs/` (see [Project Docs](#project-docs)).

The design docs say: **do not invent values.** Anything they don't define is marked **TBD**. Leave it TBD or ask; don't guess. Prop names in `ui.md` are only proposals.

Planned routes: `/` (landing), `/onboarding` (choose a handle: 3–30 chars, `[a-z0-9_-]`, lowercased, unique), `/dashboard` (link editor with a live phone preview), `/user/[handle]` (public profile; unknown handle → 404).

Code structure and naming follow `docs/architecture.md`: Server Components by default, kebab-case file names with PascalCase components, verb-first Server Actions. It replaces the "PascalCase file names" line in `ui.md`.

## Doc Convention

Whenever you create a new file in `docs/`, add it to **Project Docs** below in the same change. Give it one line that says what the file covers and when to read it. Keep the list in step with `docs/`: if you rename or delete a doc, update its entry.

## Project Docs

- `docs/architecture.md`: rendering model (Server and Client Components, Server Actions), folder structure (`app/`, `components/ui/`, `components/[feature]/`, `lib/db|auth|types/`) and naming conventions. Read it before creating any new file or deciding where code goes.
- `docs/auth.md`: NextAuth setup (JWT sessions, `lib/auth/`), `proxy.ts` protecting `app/(dashboard)/*`, the public `/user/[handle]` page, and `requireUserId()` in every Server Action. Read it before adding a route, a Server Action, or anything that reads the session.
- `docs/coding-standards.md`: TypeScript strict, Prettier + Next.js ESLint, import order, function-declaration components with named exports (default export only in Next.js route files), async/await only, throw `Error` objects only, no `any` and no bare `@ts-ignore`. Read it before writing or reviewing any code.
- `docs/data-fetching.md`: reads in Server Components through `lib/db/queries/` (no `fetch` to our own API), private data uncached and scoped by user id, the public profile cached by handle with `use cache` + `cacheTag`, `updateTag` after mutations, and Client Components getting data only through props. Read it before writing a page that loads data or a mutation that changes public data.
- `docs/data-mutations.md`: the five steps every Server Action follows (session → Zod → scope by user id → write → revalidate), the typed `ActionResult`, which revalidation call to use, and the scope and write pattern for each operation. Read it before writing or changing any Server Action.
- `docs/database.md`: MongoDB + Mongoose: the cached connection in `lib/db/`, models in `lib/db/models/`, schema rules (strict, timestamps, indexes), and the rule that every query is scoped to the signed-in user's id. Read it before writing a model, a query or a Server Action that touches data.
- `docs/design-system.md`: design tokens (fonts, colors, type scale, spacing, radius, shadows, breakpoints, motion), with Tailwind mappings and measured contrast. Read it before styling anything or adding theme tokens to `app/globals.css`.
- `docs/errors-and-validation.md`: Zod validation at every Server Action boundary (shared schemas in `lib/validation/`), the typed `ActionResult` for inline field errors, throwing and logging unexpected errors for `error.tsx`, and never exposing raw errors or stack traces to the client. Read it before writing a Server Action, a form, or any error handling.
- `docs/git-conventions.md`: Conventional Commits (`feat`/`fix`/`docs`/`refactor`/`test`/`chore` + imperative subject), `<type>/<feature>` branch names, one branch per feature merged only through a human-reviewed PR (never commit to `main`), and keeping PR history clean. Read it before committing, branching or opening a PR.
- `docs/routing.md`: route map (public `/` and `/user/[handle]`, `(auth)` and `(dashboard)` groups), when to add `layout`/`loading`/`error` files, and the rule that `app/api/` is only for webhooks and third-party callbacks while all other data work uses Server Actions. Read it before adding a route or an API handler.
- `docs/security.md`: secrets in env vars only (`.env.local` git-ignored, `.env.example` committed), CSP / X-Frame-Options / Referrer-Policy in `next.config.ts`, rate limits on sign-in and link creation, escaping user content, and `rel="noopener noreferrer"` on outbound links. Read it before adding an env variable, a third-party script/host, or rendering user content.
- `docs/testing.md`: Vitest unit tests for pure functions and Zod schemas (`*.test.ts` next to the file), end-to-end QA through Playwright MCP driven by the `run-qa-suite` skill (no committed specs or config), Server Actions tested through QA not mocks, the separate test database (`MONGODB_URI_TEST` in `.env.test`), and fully independent tests. Read it before writing a test or running QA.
- `docs/ui.md`: component specs (Button, Input, Tabs, LinkRow, ProfileLinkButton, …), the layout of each planned route, and accessibility requirements. Read it before building a component in `components/ui/` or a page.

## Stack notes

- **Next.js 16.5 / React 19.3.** APIs differ from older versions. Read the guides in `node_modules/next/dist/docs/` (`app/`, `architecture/`, …) before writing Next.js code.
- `next.config.ts` turns on `cacheComponents` and `partialPrefetching`, which change how data fetching and caching work. Check the bundled docs before using `fetch` caching, dynamic APIs or route segment config.
- Layouts and pages use the global typed helpers `LayoutProps<"/route">` / `PageProps<"/route">` (generated into `.next/types`).
- **Tailwind CSS v4** runs through a Turbopack loader rule in `next.config.ts` (`@tailwindcss/turbopack`), not PostCSS, and there is no `postcss.config` or `tailwind.config`. Put theme tokens in `@theme` in `app/globals.css`. The config block in `design-system.md` is written v3-style, so translate it to `@theme`. The design-system `gray` scale **replaces** Tailwind's default gray.
- Design fonts are Hanken Grotesk (`--font-display`) and Figtree (`--font-sans`) through `next/font/google`. The starter still loads Geist, which needs replacing. Icons use Lucide.

## Live Docs (Context7)

Before writing code that uses Next.js, Mongoose, NextAuth, Zod or any other library, **always** fetch its current docs through Context7 first (`resolve-library-id`, then `query-docs`). Pass the version installed in `package.json` when there is one.

- Don't rely on training data for API signatures, config options or version-dependent behavior. Check them in Context7 every time, even for popular libraries and even when you feel sure.
- For Next.js, also read the bundled guides in `node_modules/next/dist/docs/` (see [Stack notes](#stack-notes)). They match the installed version exactly, so they win if the two disagree.
- If Context7 has no docs for a library (no match, an error or a quota limit), **tell the user first** and say which parts you couldn't check. Then carry on.

## React Best Practices (skill)

Load the `vercel-react-best-practices` skill whenever you write, review or refactor React components, pages, layouts or Server Actions, and when data fetching, bundle size or re-renders are involved. Read only the rule files that apply (`rules/<prefix>-*.md`), not the whole `AGENTS.md`.

It is generic React/Next.js advice. **This project's `docs/` and the bundled Next.js guides win** where they disagree:

- Cross-request caching uses `use cache` + `cacheTag` (`data-fetching.md`), not `server-cache-lru` (no `lru-cache`).
- Client Components get data only through props (`data-fetching.md`), so skip `client-swr-dedup` (no SWR, no client fetching of our own API).
- `app/api/` is only for webhooks and callbacks (`routing.md`). `async-api-routes` applies there and nowhere else.
- Don't add a dependency a rule suggests (`better-all`, `lru-cache`, `swr`, …) without asking first.
