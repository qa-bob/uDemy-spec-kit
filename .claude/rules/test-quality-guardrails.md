---
paths:
  - "test/**"
  - "src/schemas/**"
  - "schemathesis.toml"
  - "playwright.config.ts"
  - "vitest.config.ts"
---

# Test quality guardrails: suppressions

A test exists to fail when the product is wrong. A **suppression** is anything that stops a test from failing without fixing the cause. Every suppression below is **forbidden** unless it follows the exception format at the end of this file. This applies to Playwright API and e2e specs, Vitest tests, Zod schemas, helpers, clients and Schemathesis runs.

When a test fails: find the cause (`heal-test`). If the product is wrong, leave the test failing and file it (`report-bug`). Never make it green another way.

## Forbidden: skipping and expecting failure

- `test.skip(...)`, `test.fixme(...)`, `test.fail(...)`, `describe.skip`, `it.skip`, `it.todo` on a test that used to run
- `test.only` / `it.only` / `describe.only` anywhere in committed code
- Conditional skips that hide failures: `test.skip(!process.env.X)` is allowed **only** for an env-dependent suite that is still run in CI, never to dodge a failing case
- Deleting or commenting out a failing test or assertion

## Forbidden: weakened assertions

- Status ranges or classes: `toBeLessThan(500)`, `toBeGreaterThanOrEqual(200)`, `res.ok()` as the only check, `[200, 201, 204].includes(status)`. Assert the **exact** documented status. (Only exception: fixture teardown, which isn't a test assertion.)
- Truthiness instead of values: `toBeTruthy()` / `toBeDefined()` / `not.toBeNull()` where the actual value is known
- `expect.soft` in place of a hard assertion in a test body
- `expect.anything()`, `expect.any(Object)` or broad `objectContaining` where the contract defines the value
- Changing an expected value to match the actual result without a contract or spec change that says so
- Regex or `toContain` loosened to match a wrong response

## Forbidden: hidden control flow

- `try { ... } catch {}` around requests or assertions, or `.catch(() => {})`
- Early returns that skip assertions: `if (!res.ok()) return;`, `if (body.items.length === 0) return;`
- Assertions inside `if` branches, so a test can pass without asserting anything
- Clients or helpers that throw away, retry or rewrite non-2xx responses

## Forbidden: type and lint suppressions

- `// @ts-ignore`, `// @ts-expect-error`, `// @ts-nocheck`
- `as any`, `as unknown as T`, `<any>`, non-null `!` used to silence a real `undefined`
- `// eslint-disable...`, `// prettier-ignore` used to hide a real problem

## Forbidden: permissive schemas

(details: `.claude/skills/api-test/docs/schema-first-pitfalls.md`)

- `z.any()`, `z.unknown()` for a documented field
- `z.object()` / `.loose()` / `.passthrough()` for response bodies: use `z.strictObject()`
- `.optional()` / `.nullable()` / `.nullish()` / `.default()` / `.catch()` not backed by the contract
- `z.string()` where the contract has an enum, format (uuid, email, date-time) or length limits
- `z.coerce.*` on response fields
- Using `.safeParse()` and ignoring the result, instead of `.parse()`

## Forbidden: timing and retry masking

- `page.waitForTimeout()`, `setTimeout` sleeps, polling loops without a deadline and assertion
- Raising `timeout`, `expect.timeout`, `retries` or `--repeat-each`-style retries to make a flaky test pass
- `test.describe.configure({ retries: N })` on a single file

## Forbidden: Schemathesis suppressions

- `--exclude-checks` or `[checks.<name>] enabled = false`
- `--exclude-path`, `--exclude-method`, `--exclude-operation-id` or `--exclude-by` to dodge a failing operation
- `--baseline` / `--baseline-update` to accept failures
- `--suppress-health-check`, lowering `--max-examples`, or `--mode positive` to make a run pass
- Editing the OpenAPI document to match the server's current behavior

## Forbidden: config-level suppression

- Changing `testMatch`, `testIgnore`, `include`, `exclude` or `grepInvert` to drop failing tests
- Removing `forbidOnly`, or changing `retries` in `playwright.config.ts` to hide failures

## The only allowed exception

When there's a genuine reason (a filed product bug with a fix pending, an environment that can't support the case yet), the suppression must be the **narrowest possible**, sit on the line itself and carry this exact comment:

```ts
// guardrail-exception: <JIRA-KEY or issue URL> | <reason> | expires <YYYY-MM-DD>
test.fixme("rejects a negative price with 422 @negative", async ({ widgets }) => { ... });
```

```toml
# guardrail-exception: <JIRA-KEY> | <reason> | expires <YYYY-MM-DD>
```

Rules for exceptions:
1. The ticket must exist and describe the product bug or limitation. Never invent a key.
2. Prefer `test.fail()` (still runs, and alerts when the bug is fixed) over `test.skip()` / `test.fixme()`.
3. Expiry is at most 30 days out. An expired exception is itself a failure in review.
4. Claude **never adds an exception on its own**. Propose it, show the exact line, and wait for the user's explicit approval.
5. Every exception is listed in the PR description under "Guardrail exceptions".

## How to check

Before finishing any test change, search the diff for suppressions:

```bash
git diff main...HEAD -- test src/schemas schemathesis.toml playwright.config.ts \
  | grep -nE '^\+.*(\.skip\(|\.fixme\(|\.fail\(|\.only\(|\.todo\(|@ts-(ignore|expect-error|nocheck)|as any|as unknown as|eslint-disable|waitForTimeout|expect\.soft|z\.any\(|z\.unknown\(|passthrough\(|\.loose\(|z\.coerce|exclude-checks|baseline|toBeLessThan\(5|catch *\(\) *=> *\{\})' \
  | grep -v 'guardrail-exception'
```

Any hit without a valid `guardrail-exception` comment directly above it must be fixed before commit. `pr-review` treats each one as **Blocking**.
