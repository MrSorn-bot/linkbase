# Linkbase — Architecture

How the codebase is organised and named. For visual tokens see `design-system.md`; for component specs and page layouts see `ui.md`. Anything not decided yet is marked **TBD**.

---

## 1. Rendering model

The app uses the Next.js **App Router** (`app/`).

- **Server Components by default.** Every page, layout and component is a Server Component unless it needs interactivity.
- **Client Components only where interactivity is needed**: state, effects, event handlers, browser APIs (for example Toggle, Tabs, Accordion, the add-link dialog, live handle validation). Mark them with `'use client'` at the top of the file.
- Keep the client boundary as low in the tree as possible. Fetch data in a Server Component and pass it down as props, rather than making a whole page a Client Component.
- Mutations go through **Server Actions** (`'use server'`). Check auth inside every action; an action is a public endpoint.

## 2. Folder structure

```
app/                    # routes: layouts, pages, loading/error/not-found (see routing.md)
components/
  ui/                   # UI primitives (Button, Input, Card, …), see ui.md
  [feature]/            # feature components, e.g. components/dashboard/, components/profile/
lib/
  db/                   # database client, models/, queries/ (read helpers, see data-fetching.md)
  auth/                 # auth helpers
  types/                # shared TypeScript types
  validation/           # shared Zod schemas, see errors-and-validation.md
public/                 # static assets
docs/                   # project docs
```

- **`components/ui/`** holds generic, reusable primitives with no feature or data logic.
- **`components/[feature]/`** holds components belonging to one feature. They may compose `ui/` primitives; `ui/` never imports from a feature folder.
- **`lib/`** holds shared non-UI code, with one folder per concern. Code in `lib/db/` and `lib/auth/` is server-only and must never be imported by a Client Component. Optionally add `import 'server-only'` to make that a build error (the `server-only` package is not installed yet).
- Import with the `@/` alias (`@/components/ui/button`, `@/lib/db`).

Database: MongoDB with Mongoose. Models go in `lib/db/models/`; see `database.md`.

Auth: NextAuth (Auth.js v5); see `auth.md`.

Undecided (**TBD**): where Server Action files live.

## 3. Naming

| Thing | Convention | Example |
|---|---|---|
| Files and folders | kebab-case | `link-row.tsx`, `profile-header.tsx`, `lib/auth/` |
| React components | PascalCase | `export function LinkRow()` in `link-row.tsx` |
| Server Actions | verb-first camelCase | `createLink`, `updateProfile`, `deleteLink`, `claimHandle` |

Route segment files keep the names Next.js requires (`page.tsx`, `layout.tsx`, `not-found.tsx`, `[handle]`).

> `ui.md` mentions "PascalCase file names". This document replaces that rule: **file names are kebab-case**, and only the component inside is PascalCase.
