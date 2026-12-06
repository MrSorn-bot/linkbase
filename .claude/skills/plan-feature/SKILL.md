---
name: plan-feature
description: Plan a new Linkbase feature before any code is written. Use this every time the user starts, plans, scopes or kicks off a new feature, page, route, Server Action, model or component (e.g. "let's build X", "add Y", "plan the onboarding flow", "what would it take to…"). Enters Plan Mode, writes a short technical plan grounded in docs/, waits for explicit approval, then saves the plan to plans/<current-branch>.md.
---

# plan-feature

Run this at the start of every new feature, **before writing any code**.

## 1. Enter Plan Mode

Call `EnterPlanMode` first. While in Plan Mode, only read and search; create or edit nothing.

## 2. Read the docs the plan depends on

Always read:

- `docs/architecture.md`: where files go, naming, Server vs Client Components.
- `docs/database.md`: models, queries, scoping every query to the user's id.

Then read the docs that match the feature (the **Project Docs** list in `CLAUDE.md` says what each covers). Typical matches:

| Feature touches… | Also read |
| --- | --- |
| A new route or page | `docs/routing.md`, `docs/ui.md` |
| Session, sign-in, protected pages | `docs/auth.md` |
| A Server Action / form | `docs/data-mutations.md`, `docs/errors-and-validation.md` |
| Loading data on a page | `docs/data-fetching.md` |
| Styling or components | `docs/design-system.md`, `docs/ui.md` |
| Env vars, user content, outbound links | `docs/security.md` |

Also look at the existing code the feature will touch. Do not invent values the docs leave **TBD**: list them as open questions.

## 3. Write the plan

Keep it short. Use this structure:

```markdown
# Plan: <feature name>

## Goal
One or two sentences: what the user can do when this is done.

## Docs followed
- `docs/architecture.md` – <the rule that shapes this plan>
- `docs/database.md` – <…>
- `docs/<feature doc>.md` – <…>

## Files
| Action | Path | Purpose |
| --- | --- | --- |
| Create | `app/(dashboard)/…/page.tsx` | … |
| Edit | `lib/db/models/…` | … |

## Steps
1. …
2. …

## Open questions
- <anything TBD in the docs or unclear in the request; "None" if none>

## QA Scenarios
- **Happy path:** <user does X> → <expected result>
- **Auth boundary:** <signed-out user / other user does X> → <expected result>
- **Validation:** <user submits invalid Y> → <expected inline error>
- **Edge case:** <e.g. duplicate, empty list, max length> → <expected result>
```

QA Scenarios rules:

- 3–6 scenarios, **one line each**: what the user does → what should happen.
- Cover at least one each of: happy path, auth boundary, validation, edge case.
- Be concrete: real inputs, real routes, real messages or status codes (e.g. "Signed-out user opens `/dashboard` → redirected to sign-in").

## 4. Wait for explicit approval

Present the plan with `ExitPlanMode` and stop. **Do not write any code** until the user clearly approves (e.g. "approved", "go ahead", "yes, build it"). If they ask for changes, revise the plan and present it again. Silence or an unrelated reply is not approval.

## 5. Save the approved plan

Once approved, before starting implementation:

1. Get the branch name: `git branch --show-current`.
   - If it is `main`, stop and suggest creating a `<type>/<feature>` branch first (`docs/git-conventions.md`), then continue on that branch.
2. Save the approved plan, unchanged, to `plans/<branch-name>.md`. A branch like `feat/onboarding` gives `plans/feat/onboarding.md`; create the folder if needed.
3. Tell the user the path, then hand off to implementation, following the plan.
