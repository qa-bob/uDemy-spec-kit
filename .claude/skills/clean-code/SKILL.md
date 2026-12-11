---
name: clean-code
description: Review and refactor TypeScript source and test code for readability, naming, duplication and test hygiene without changing behavior. Use when the user asks to clean up, tidy, refactor or simplify code or tests.
argument-hint: "Files or folder to clean up (default: uncommitted changes)"
user-invocable: true
---

# Clean code

## User input

```text
$ARGUMENTS
```

## Scope

If the user named files, use those. Otherwise use the uncommitted changes: `git diff --name-only` plus untracked files from `git status`. Do not wander into unrelated files.

## Safety net first

Run `npm test`, `npm run typecheck` and (if `test/e2e/` files are in scope) `npm run test:e2e:chromium` **before** changing anything. If something already fails, stop and report it. Refactoring on a red build hides what broke.

## What to look for

**Naming and structure**
- Names say what a thing is or does; no `data`, `temp`, `helper2`.
- Functions do one thing and stay short; early returns instead of deep nesting.
- No dead code, commented-out code, stray `console.log` or unused imports/exports.
- Magic numbers and strings become named constants.

**TypeScript**
- No `any`; prefer inferred types from Zod (`z.infer`) over hand-written duplicates.
- `type`-only imports where possible (`import type { Page }`).
- No non-null assertions (`!`) that hide a real undefined case.

**Playwright tests**
- Selectors live in page objects under `test/e2e/pages/`, not in specs.
- Specs import `test`/`expect` from `test/e2e/fixtures`, not straight from `@playwright/test`.
- Locators: `getByRole` > `getByLabel` > `getByTestId` (`data-testid`) > CSS. No XPath.
- No `page.waitForTimeout()`; rely on auto-waiting and web-first assertions (`await expect(locator).toBeVisible()`).
- Each test is independent; no shared mutable state between tests.

**Vitest tests**
- One behavior per `it`, with a name that reads as a sentence.
- Arrange / act / assert is visible; repeated fixtures become a small factory function.

## How to change things

1. Make small, behavior-preserving edits. Never change what a test asserts in order to make code "cleaner".
2. Re-run the same checks from the safety-net step after the edits; all must still pass.
3. Report a short list: what changed and why, grouped by file. Mention anything you noticed but deliberately left alone (e.g. a real bug - hand that to `report-bug`).
