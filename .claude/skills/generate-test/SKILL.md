---
name: generate-test
description: Write new automated tests - Playwright e2e specs with page objects, or Vitest unit and schema tests - from a spec, test plan, user story or a page. Use when the user asks to write, add, create or generate tests.
argument-hint: "What to test: a feature, test plan, page URL or source file"
user-invocable: true
---

# Generate tests

## User input

```text
$ARGUMENTS
```

## 1. Decide what to build from

In order of preference:
1. a test plan from `plan-test` (`specs/<feature>/test-plan.md` or `docs/test-plans/`);
2. the spec-kit spec: acceptance scenarios in `specs/<feature>/spec.md`;
3. a Jira ticket's acceptance criteria;
4. the live page or source code the user points to.

If there's nothing to say what "correct" is, ask before writing tests. Tests that only describe what the code happens to do today prove nothing.

## 2. Pick the layer

- Pure logic or data shapes: **Vitest** in `test/**/*.test.ts` (schemas: `test/api/`, see `api-test`).
- User journeys through the UI: **Playwright** in `test/e2e/specs/<area>.spec.ts`.
Push checks down to the cheapest layer that can catch the bug.

## 3. Playwright conventions (follow the existing example)

- **Page objects** in `test/e2e/pages/<Name>Page.ts`, extending `BasePage` (`constructor(page, path)`, `goto()`, `heading()`). Locators are `readonly` fields; actions are `async` methods named after user intent (`signIn`, `addToCart`).
- **Register** each new page object as a fixture in `test/e2e/fixtures/index.ts`.
- **Specs** import `{ test, expect }` from `../fixtures`, group with `test.describe`, and name tests as behavior: `"shows an error for an expired card"`.
- **Locators:** `getByRole` > `getByLabel` > `getByText` > `getByTestId` (`data-testid`). No XPath, no positional CSS.
- **Assertions:** web-first only (`await expect(locator).toBeVisible()`, `toHaveURL`, `toHaveText`). No `waitForTimeout`.
- **Tags** in the title for selection: `@smoke` for critical paths, `@regression` otherwise.
- Tests run in parallel and must not depend on each other or on order.
- To learn a real page's locators, `npm run test:e2e:codegen -- <url>` opens the recorder (user's screen); use it as a starting point, then move selectors into the page object.

## 4. Cover

For each requirement: the happy path, the key negative/validation cases, and boundaries. Map each test back to its requirement ID or acceptance scenario in a comment or the test title.

## 5. Verify

Run the new tests (`npx playwright test <file> --project=chromium` or `npx vitest run <file>`) and `npm run typecheck`. Every new test must pass. Then briefly prove it can fail: break the assertion locally, watch it go red, put it back. Report what was added and which requirements are now covered.
