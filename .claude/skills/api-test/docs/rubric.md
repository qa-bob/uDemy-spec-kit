# API test rubric

Score generated or changed API tests before calling them done, and in PR review (`pr-review`). Score each criterion **0, 1 or 2** using the descriptions, and cite `file:line` evidence for every score below 2.

## Automatic fail (check first)

Any one of these fails the whole change, whatever the score:

- [ ] A suppression from `.claude/rules/test-quality-guardrails.md` without a valid `guardrail-exception` comment
- [ ] A secret, token or real personal data in test code, fixtures, reports or docs
- [ ] A new or changed test that doesn't pass, or was never run (except a documented `test.fail()` exception tied to a filed bug)
- [ ] `npm run typecheck` fails

## Criteria

| # | Criterion | 0 (missing) | 1 (partial) | 2 (meets the bar) |
|---|---|---|---|---|
| 1 | **Contract coverage** | Operations or documented status codes untested | Happy paths covered, some documented codes missing | Every documented status code of every touched operation has a test |
| 2 | **Negative coverage** | Few or no negatives | Some negatives; [negative-patterns.md](negative-patterns.md) not walked | Checklist walked; each item has a test or a one-line reason it doesn't apply |
| 3 | **Assertion strength** | Status ranges, truthiness, or status-only checks | Exact status, but bodies unchecked or only partly checked | Exact status + schema parse + specific values; errors assert code and field |
| 4 | **Schema strictness** | `z.object`, `any` or loose optionals on responses | Mostly strict, a few pitfalls from [schema-first-pitfalls.md](schema-first-pitfalls.md) | Strict, contract-exact, with an error schema and a unit test proving a bad body fails |
| 5 | **Isolation and data** | Depends on existing data or test order | Creates its data but doesn't clean up, or shares state | Factory-built unique data, cleaned up in fixtures, safe in parallel |
| 6 | **Auth coverage** | No auth negatives | 401 only | 401 variants + 403 scope/role + cross-user or tenant access (BOLA) where relevant |
| 7 | **Structure and reuse** | URLs and requests built inline in specs | Client exists but specs bypass it or clients assert | Follows `pattern/`: schema → client (no asserts) → helpers → spec |
| 8 | **Readability** | Unclear titles, magic values | Mostly clear | Titles state behavior + status; tagged `@smoke`/`@negative`/`@contract`; arrange/act/assert visible |
| 9 | **Fuzzing** | Not run when an OpenAPI doc exists | Run, findings not triaged | Run with all checks; each finding filed and locked in as a regression spec |
| 10 | **Traceability** | No link to requirements | Some tests mapped | Each test maps to an FR or acceptance scenario, and the OpenAPI version is recorded |

Criteria that genuinely don't apply (no streaming, no OpenAPI document yet) are marked **N/A** with a reason and dropped from the maximum.

## Verdict

- **Pass:** no automatic fail, total ≥ 85% of the applicable maximum, and **no 0** on criteria 1 to 4
- **Revise:** no automatic fail, but below the threshold or a 0 on criteria 1 to 4
- **Fail:** any automatic fail

## Report format

```markdown
### API test rubric: <feature or PR>
Automatic fail: none | <which, with file:line>

| # | Criterion | Score | Evidence |
|---|---|---|---|
| 1 | Contract coverage | 2 | |
| 2 | Negative coverage | 1 | widgets.api.spec.ts: no 409 duplicate case |
| ... |

**Total:** 17/20 (85%)   **Verdict:** Pass
**To reach 2s:** <short, specific list>
```
