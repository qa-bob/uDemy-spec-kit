# Failure triage

One shared way for every agent to classify a failure, whatever produced it: a Playwright API or e2e spec, Vitest, `tsc`, Schemathesis, or `npm`/`pip` setup. Classify **before** changing anything. The class decides who acts and what's allowed.

## 1. Reproduce

A failure you can't reproduce hasn't been triaged yet.

| Source | Reproduce with |
|---|---|
| Playwright | `npx playwright test <file> -g "<title>" --project=<p> --trace on` |
| Flake check | add `--repeat-each=10 --workers=1`, then again with default workers |
| Vitest | `npx vitest run <file> -t "<name>"` |
| Typecheck | `npm run typecheck` |
| Schemathesis | the printed `curl` reproduction, or rerun with the printed `--seed` |
| API by hand | [token-mint.md](../../skills/api-test/docs/token-mint.md) probes |

Record: how many runs failed out of how many (e.g. 3/10), and the first error line.

## 2. Classify

Ask these in order; the first "yes" wins.

| # | Question | Class |
|---|---|---|
| 1 | Did it fail before any test ran: install, browser download, config parse, `tsc`? | **Setup** |
| 2 | Is something outside the code unavailable or misconfigured: site or API down, DNS, TLS, missing env var, expired credentials, rate limit, a shared test tenant someone else changed? | **Environment** |
| 3 | Does it pass sometimes and fail sometimes with no code change? | **Flaky** (then find the underlying class below; flaky is a symptom, not a cause) |
| 4 | Is the test wrong: stale locator, wrong expected value, missing wait for a real condition, data it didn't create, shared state, a broken client or helper? | **Test defect** |
| 5 | Does the product break the spec, acceptance criteria or OpenAPI document? | **Product bug** |
| 6 | Is the product consistent, but the spec or contract is wrong, ambiguous or missing the case? | **Contract gap** |
| 7 | None of the above, or evidence points two ways | **Unknown** |

## 3. Evidence each class needs

| Class | Minimum evidence before you act |
|---|---|
| Setup | the failing command and its first error line |
| Environment | the failing host or variable **name** (never its value), and the same probe failing outside the test |
| Test defect | what the test expected vs what the page or API actually did, and why the product is right (cite the spec) |
| Product bug | 2+ reproductions, the requirement it breaks (FR id, acceptance scenario or OpenAPI operation + status), request/response or screenshot/trace with secrets removed |
| Contract gap | the spec text (or its absence) and the observed behavior |
| Flaky | pass/fail counts, and what differs between passing and failing runs (trace comparison) |

## 4. Who acts, and what's allowed

| Class | Owner | Allowed | Never |
|---|---|---|---|
| Setup | main session (installs need user approval) | report the exact fix command | install or upgrade anything without approval |
| Environment | user / main session | report what's missing or down | change tests to work around it; read `.env` to "check" |
| Test defect | `test-healer` | fix the cause in the right place, then prove it with `--repeat-each=10` | weaken assertions, skip, raise timeouts or retries |
| Product bug | `bug-reporter` | draft the report; keep a failing test that reproduces it | change the test to pass; file without user approval |
| Contract gap | main session → user, `jira-ticket` | list it as an open question; draft a contract ticket | edit the OpenAPI document or loosen the Zod schema to match |
| Unknown | main session → user | report both candidate classes with evidence | guess and fix |

All suppressions stay governed by [.claude/rules/test-quality-guardrails.md](../../rules/test-quality-guardrails.md). Triage never justifies one by itself.

## 5. Special cases

- **5xx in any negative test** is a product bug: bad client input must never produce a server error.
- **Schemathesis `ignored_auth` or `object_level_authorization`** are security bugs. Severity starts at **Critical**; flag them first in the deliverable.
- **Passes locally, fails in CI:** compare environment variables (names), worker count, `retries` and browser versions before calling it flaky.
- **Several failures at once:** group them by first error line. One root cause (e.g. auth setup failing) often explains them all; triage the group, not each test.
- **Test fails because a previous fix was a suppression:** remove the suppression and triage the original failure.

## 6. Report it

Put each failure in the deliverable's **Findings** ([deliverable-boilerplate.md](deliverable-boilerplate.md)) as:

```
<Class> | <test title or command> | <file:line or endpoint> | <runs failed>/<runs> | <evidence> | <owner / next step>
```

If the same root cause will likely come back (a recurring flake, an environment quirk), record it per [agent-memory-protocol.md](agent-memory-protocol.md).
