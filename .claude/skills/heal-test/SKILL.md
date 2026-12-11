---
name: heal-test
description: Diagnose and fix failing or flaky Playwright and Vitest tests - broken locators, timing problems, stale test data - without hiding real bugs. Use when a test fails, is flaky, or the user asks to fix, heal or stabilize a test.
argument-hint: "Failing test name or file (default: last failing run)"
user-invocable: true
---

# Heal a test

## User input

```text
$ARGUMENTS
```

## The rule that matters most

A test is healed when it passes **for the right reason**. Never make it pass by deleting or loosening the assertion, adding `test.skip`, raising timeouts, or adding `waitForTimeout`. If the product is wrong, the test is right: stop and hand off to `report-bug`.

## Steps

1. **Reproduce.** Run only the failing test, with a trace:
   `npx playwright test <file> -g "<title>" --project=chromium --trace on`
   For flakiness, repeat it: `--repeat-each=10 --workers=1`, then again with default workers.
   For Vitest: `npx vitest run <file> -t "<name>"`.
2. **Gather evidence** from `test-results/<test>/`: the error message, the error-context accessibility snapshot, the screenshot and the trace (`npx playwright show-trace <trace.zip>`, user's screen). Compare what the test expected with what the page actually had.
3. **Find the root cause** and name it as one of:

   | Cause | Signs | Fix |
   |---|---|---|
   | Locator drift | element renamed, moved, new text | update the locator **in the page object**, preferring role/label/test id |
   | Timing / race | passes on retry, fails under parallel load | wait for the real condition: web-first assertion, `waitForResponse`, `toHaveURL` |
   | Test data | depends on existing records, order or dates | create the data in the test or fixture; isolate per test |
   | Shared state | passes alone, fails with others | remove cross-test state; check `storageState` / setup project |
   | Environment | site down, auth expired, env var missing | report it; don't change the test |
   | **Product bug** | behavior contradicts the spec or acceptance criteria | **don't change the test**; go to `report-bug` |

4. **Fix the cause, in the right place.** Locators in page objects, not specs. One cause, one minimal change.
5. **Prove it.** Run the healed test with `--repeat-each=10` and then the whole file. All must pass. Run `npm run typecheck`.
6. **Report:** the failure, the root cause with its evidence, the change made (file:line), and the proof run. If it was a product bug, say so plainly and leave the test failing.
