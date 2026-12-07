---
name: run-qa-suite
description: Run end-to-end QA for the current Linkbase branch locally with Playwright MCP. Use this whenever the user asks to run QA, test the app, check that a feature works in the browser, or verify a flow end to end (e.g. "run QA", "QA this", "run the QA suite", "test the app", "test it in the browser", "check the signup flow works", "does it work end to end?"), including after create-feature or write-tests finishes. Reads the QA Scenarios from plans/<current-branch>.md, starts the app on localhost:3000 against the test database (MONGODB_URI_TEST from .env.test), resets that database between scenarios, drives happy path, auth boundary, validation and edge cases, fixes failures in code and re-runs (max 3 attempts per failure), then reports a summary and stops.
---

# run-qa-suite

Run this when the user asks for QA. It drives the real app in a browser through the branch's QA scenarios, against the test database only, and fixes what fails.

## 1. Load the scenarios

1. Get the branch: `git branch --show-current`.
2. Read `plans/<branch-name>.md` (e.g. `feat/auth` → `plans/feat/auth.md`). If it doesn't exist, **stop and ask** which scenarios to run.
3. Take the **QA Scenarios** section. Each bullet is one scenario. Make sure the set covers **happy path, auth boundary, validation and edge cases**. If a category is missing, tell the user and ask whether to add one; don't invent expected behavior.
4. Read `docs/testing.md` (§3 QA, §4 Independence). It wins over this skill where they disagree. Expected values the docs or plan mark **TBD** stay TBD: ask, don't guess.

## 2. Point the app at the test database

QA must never touch the dev or prod database.

1. Read `MONGODB_URI_TEST` from `.env.test`. If the file or the variable is missing or empty, **stop** and tell the user. Never fall back to `MONGODB_URI`.
2. Safety check before going on. The URI must name a database explicitly (a path after the host, e.g. `/linkbase-test`), and that database must differ from the one `MONGODB_URI` in `.env.local` uses (a URI with no database path means Mongo's default, `test`). If either check fails, **stop** and tell the user which database it would hit. Don't print credentials from either URI.
   Note the database name that passed: it is the **expected name** for the rest of the run. `.env.test` can change while QA runs, so every reset (§3) re-checks against it.
3. The app's `connectDB()` reads `MONGODB_URI`. Next.js looks in `process.env` before `.env.local`, so start the dev server with `MONGODB_URI` overridden by the test URI (other variables such as `AUTH_SECRET` still come from `.env.local`):

   ```bash
   set -a; . ./.env.test; set +a
   MONGODB_URI="$MONGODB_URI_TEST" npx next dev --port 3000
   ```

   - Run it in the background, then wait until `http://localhost:3000` responds.
   - If port 3000 is already in use, **stop and ask** the user to stop that server: you can't tell which database it uses. Don't kill a process you didn't start.

## 3. Reset the test database

Before **every** scenario (and before each re-run), empty every collection in the test database. Delete the documents, not the collections, so the indexes the app relies on (unique email, TTL on rate limits, …) stay in place.

Pass the expected name from §2 as `EXPECTED_DB`. The script checks the database it connected to **before** deleting anything, and refuses if the name differs:

```bash
EXPECTED_DB=linkbase-test node --env-file=.env.test -e "
const mongoose = require('mongoose');
(async () => {
  const uri = process.env.MONGODB_URI_TEST;
  const expected = process.env.EXPECTED_DB;
  if (!uri) throw new Error('MONGODB_URI_TEST is not set');
  if (!expected) throw new Error('EXPECTED_DB is not set');
  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  if (db.databaseName !== expected) {
    await mongoose.disconnect();
    throw new Error('Refusing to reset: connected to ' + db.databaseName + ', expected ' + expected);
  }
  for (const c of await db.collections()) await c.deleteMany({});
  console.log('reset', db.databaseName);
  await mongoose.disconnect();
})().catch((e) => { console.error(e.message); process.exit(1); });
"
```

If it refuses, `.env.test` changed during the run: **stop**, stop the dev server and tell the user. Don't update the expected name and carry on.

## 4. Run each scenario with Playwright MCP

For each scenario, in order:

1. Reset the database (§3). Start from a fresh browser context: no cookies or session left from the last scenario.
2. Create the data the scenario needs through the UI, with its own user and a unique email or handle (`testing.md` §4). Don't rely on data from another scenario.
3. Drive the flow at `http://localhost:3000` with the Playwright MCP tools (`browser_navigate`, `browser_snapshot`, `browser_click`, `browser_type`, `browser_fill_form`, …). Prefer accessibility snapshots over screenshots for checks.
4. Check every expected result the scenario lists: the URL, the visible text, inline field errors, focus, redirects. Use `browser_console_messages` and the dev server output to spot errors. When the scenario says something is or isn't stored, check the test database directly.
5. Mark it **pass** or **fail**, with what was expected and what happened.

## 5. When a scenario fails

1. Diagnose the cause from the browser state, console, server log and code. Decide whether the code is wrong or the scenario can't be met as written. Never change a scenario or its expected values to make it pass; if it looks wrong, ask.
2. Fix it in the code, following `docs/` (`architecture.md`, `coding-standards.md` and the doc for the area you touch) and **Live Docs (Context7)** in `CLAUDE.md` before touching library code.
3. Run `npx tsc --noEmit` and `npm run lint` on the change.
4. Reset the database and re-run the failed scenario. Once it passes, re-run the whole suite from the top, since a fix can break another scenario.
5. **Cap: 3 attempts on the same failure.** After the third failed fix for the same scenario and symptom, stop fixing. Report what's blocking: the scenario, what you tried each time, the remaining error and your best guess at the cause. Then stop the dev server and hand back.

## 6. Do not

- Point QA at `MONGODB_URI` or any database other than `MONGODB_URI_TEST`.
- Add `@playwright/test`, an `e2e/` folder, `playwright.config.ts` or `.spec.ts` files (`testing.md` §3).
- Mock `requireUserId()`, Zod, Mongoose or `updateTag`.
- Edit the plan file or `docs/`.
- Commit, push or open a PR.

## 7. All green: report and stop

When every scenario passes in one full run:

1. Stop the dev server you started and close the browser.
2. Report a short summary: each scenario with its category (happy path, auth boundary, validation, edge case) and **pass**, any code you fixed along the way (file and one line on why), and anything you couldn't check.
3. Stop. Don't commit or start other work.
