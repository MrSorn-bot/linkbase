---
name: create-feature
description: Build a Linkbase feature from its approved plan. Use this whenever the user starts building or implementing a feature whose plan has been approved (e.g. "approved, build it", "go ahead", "implement the plan", "start coding the onboarding feature"), including right after plan-feature saves plans/<branch>.md. Reads the plan and the matching docs/, pulls live library docs through Context7, writes the code only (no tests, no QA, no commit), then reports in 2–3 lines and hands back.
---

# create-feature

Run this after a plan is approved. It writes the feature's code and nothing else.

## 1. Load the approved plan

1. Get the branch: `git branch --show-current`.
2. Read `plans/<branch-name>.md` (a branch like `feat/onboarding` → `plans/feat/onboarding.md`).
3. If there is no plan file, or the plan was never explicitly approved, **stop**. Tell the user and point them to `plan-feature`. Do not build from an unapproved or remembered plan.

The plan's **Files** table and **Steps** are the scope. Build exactly that. If something outside the plan turns out to be needed, or a step can't work as written, stop and ask before changing scope.

## 2. Read the docs first

Before writing any file, read:

- `docs/architecture.md`, `docs/coding-standards.md` and `docs/database.md`: always.
- Every doc listed under the plan's **Docs followed**.
- Any other doc the work touches, per the **Project Docs** list in `CLAUDE.md` (e.g. `auth.md` for anything reading the session, `data-mutations.md` + `errors-and-validation.md` for Server Actions, `design-system.md` + `ui.md` for UI, `security.md` for env vars or user content).

Values the docs mark **TBD** stay TBD: ask, don't guess.

## 3. Pull live library docs (Context7)

Follow **Live Docs (Context7)** in `CLAUDE.md`: before writing code against Next.js, Mongoose, NextAuth, Zod or any other library, look it up with Context7 (`resolve-library-id` → `query-docs`), passing the version from `package.json`. For Next.js, also read the bundled guides in `node_modules/next/dist/docs/`; they win if the two disagree. If Context7 has nothing for a library, tell the user which parts you couldn't check before going on.

## 4. Write the code

- Follow the plan's steps in order.
- Follow the docs: file locations and kebab-case names (`architecture.md`), the five Server Action steps and `ActionResult` (`data-mutations.md`), queries scoped by user id (`database.md`), coding standards (`coding-standards.md`).
- For React components, pages, layouts and Server Actions, load the `vercel-react-best-practices` skill and apply the rules that fit (waterfalls, bundle size, server performance, re-renders). Where it disagrees with `docs/`, the docs win (see **React Best Practices** in `CLAUDE.md`).
- If the feature needs a new env var, add it to `.env.example` (`security.md`). Don't edit `.env` or `.env.local`; the hook blocks it. Tell the user what to add there instead.
- Fix errors your own code introduces. Run `npx tsc --noEmit` and `npm run lint` and clean up what they report in the files you touched.

## 5. Do not

- Write or edit tests. That is `write-tests`, which the user triggers.
- Run QA or the QA Scenarios. That is `run-qa-suite`, which the user triggers.
- Commit, push, or open a PR.
- Edit the plan file.

## 6. Stop and hand back

When the build is done, stop. Report in **2–3 lines**: what was built and the main files created or changed, plus any open item (e.g. an env var the user must fill in). Then hand back. Don't start tests or QA on your own.
