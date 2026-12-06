# Linkbase — Git Conventions

Commit messages, branch names, and how work reaches `main`. Anything not decided yet is marked **TBD**.

---

## 1. Commit messages: Conventional Commits

```
<type>(<optional scope>): <imperative subject>

<optional body: what and why, wrapped at ~72 chars>

<optional footer: BREAKING CHANGE: …, Refs #123>
```

| Type | Use for |
|---|---|
| `feat` | A new user-facing feature |
| `fix` | A bug fix |
| `docs` | Documentation only (`docs/`, `README.md`, `CLAUDE.md`) |
| `refactor` | Code change with no behavior change |
| `test` | Adding or fixing tests |
| `chore` | Tooling, config, dependencies, housekeeping |

**Subject rules:**

- **Imperative mood**, as if finishing "This commit will …": `add`, `fix`, `remove`, not `added` / `adds` / `adding`.
- Lowercase after the colon, no trailing period, about 50 characters or fewer (72 at most).
- Say what changes, not how: `fix(auth): redirect to login when session expires`.
- Scope is optional and names the area: `auth`, `db`, `links`, `profile`, `dashboard`, `ui`.
- Breaking change: add `!` after the type or scope (`feat(db)!: …`) and a `BREAKING CHANGE:` footer.

```
feat(links): add reorder by drag and drop
fix(auth): keep callbackUrl on the login redirect
docs: add security guidelines
refactor(db): move read helpers to lib/db/queries
test(validation): cover invalid link urls
chore: add zod and mongoose
```

One logical change per commit. Don't mix a refactor with a feature, or formatting with a fix.

## 2. Branch names

`<type>/<short-kebab-description>`, using the same types as commits:

```
feat/add-links
feat/public-profile
fix/session-redirect
docs/security
refactor/db-queries
chore/claude-code-setup
```

- Lowercase kebab-case, short, and descriptive of the feature. No personal names, and no dates unless they're needed.
- One branch per feature or fix. Delete it after it merges.

## 3. Workflow: branch → PR → review → merge

1. Branch from an up-to-date `main`: `git switch main && git pull && git switch -c feat/add-links`.
2. Commit on the branch, following §1.
3. Push and open a **Pull Request** into `main`.
4. A **human reviews and approves** the PR.
5. Merge through the PR (§4), then delete the branch.

**Never commit or push directly to `main`.** Every change, docs included, reaches `main` only through a reviewed PR. Enforce this with GitHub branch protection on `main` (require a PR, at least 1 approval, no direct pushes) (**TBD**: not configured yet).

### For AI agents (Claude Code)

- Work on a branch named per §2. If you are on `main`, create a branch before committing.
- Don't merge PRs and don't push to `main`. A human merges after review.
- Commit and push only when asked, and use the commit format in §1.

## 4. Pull requests and clean history

**PR title** follows the commit format (`feat(links): add reorder by drag and drop`), because it becomes the commit on `main` when squash-merging.

**PR description:**

- What changes and why
- How it was tested (`npm run lint`, `npx tsc --noEmit`, manual steps)
- Screenshots for UI changes
- Linked issue, if any
- Any doc in `docs/` that changed or should change

**Keeping history clean:**

- Keep PRs small and focused on one feature or fix.
- **Rebase** onto `main` to pick up new changes (`git fetch && git rebase origin/main`). Don't merge `main` into the feature branch.
- Before asking for review, tidy the branch's own commits: squash "fix typo" / "wip" commits into the commit they fix.
- After review starts, add new commits for review feedback rather than force-pushing over reviewed commits, so reviewers can see what changed. Tidy up before merging if needed.
- Force-push only to your own feature branch, with `--force-with-lease`. Never force-push `main`.
- **Merge method:** squash merge, so each PR becomes one Conventional Commit on `main`. (**TBD**: allow rebase-merge for PRs whose separate commits are worth keeping.)

**Before merging:**

- At least **one human approval**
- Lint and type-check pass (CI to run them automatically: **TBD**)
- Branch is up to date with `main`
- All review conversations resolved

## 5. TBD

| Item | Status |
|---|---|
| GitHub branch protection on `main` | TBD |
| CI checks required before merge | TBD |
| Allowed merge methods (squash only, or also rebase) | TBD (squash by default) |
| Commit-message linting (commitlint) | TBD |
