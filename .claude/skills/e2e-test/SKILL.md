---
name: e2e-test
description: Run Playwright end-to-end tests in this repo and explain the results - pick the project and filters, read failures, traces and the HTML report. Use when the user asks to run e2e, UI or browser tests, or to show the test report.
argument-hint: "Optional: browser, spec file, test name or tag"
user-invocable: true
---

# Run end-to-end tests

## User input

```text
$ARGUMENTS
```

## How the suite is set up

- Config: `playwright.config.ts`. Tests: `test/e2e/specs/**/*.spec.ts`.
- Projects: `setup` (logs in once, saves state to `test/e2e/.auth/user.json`), then `chromium`, `firefox`, `webkit`, which all depend on `setup`.
- `BASE_URL` defaults to `https://playwright.dev`. The config loads `.env` itself; **never read `.env` or the `.auth/` folder** yourself.
- Reports: HTML in `playwright-report/`, JUnit in `test-results/junit-e2e.xml`, failure artifacts in `test-results/`.

## Commands

| Want | Command |
|---|---|
| Fast local run | `npm run test:e2e:chromium` |
| All browsers | `npm run test:e2e` |
| One file | `npx playwright test test/e2e/specs/<file>.spec.ts --project=chromium` |
| By test name | `npx playwright test -g "<name>" --project=chromium` |
| By tag | `npx playwright test --grep @smoke` |
| Watch it run | `npm run test:e2e:headed` (user's screen) |
| Open report | `npm run test:e2e:report` (serves on localhost:9323; run it in the background) |

If browsers are missing ("Executable doesn't exist"), run `npm run playwright:install` (asks first).

## Steps

1. Choose the narrowest command that answers the user's question; default to Chromium.
2. Run it and capture the summary.
3. For each failure, report: test title, file:line, the assertion or error, and what the screenshot or error context shows. The error context file in `test-results/<test>/` holds an accessibility snapshot of the page at failure, which is usually the fastest way to see why.
4. Classify each failure: **test problem** (locator, timing, data), **environment** (site down, auth expired, missing env var) or **product bug**. Say which and why.
5. Next step: test problems go to `heal-test`, product bugs to `report-bug`.

Do not edit tests in this skill. It runs and explains.
