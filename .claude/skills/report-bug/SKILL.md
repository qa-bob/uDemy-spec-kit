---
name: report-bug
description: Write a clear, reproducible bug report with steps, expected vs actual, environment and evidence from test runs, then file it as a Jira ticket or GitHub issue after the user confirms. Use when the user found a bug, a test exposed a product defect, or they ask to report or log a bug.
argument-hint: "What went wrong, or the failing test"
user-invocable: true
---

# Report a bug

## User input

```text
$ARGUMENTS
```

## 1. Confirm it is a bug

Rule out test problems first (see `heal-test`): a broken locator, timing or bad test data is not a product bug. Reproduce it at least twice. Check the spec (`specs/<feature>/spec.md`) or acceptance criteria to show what the correct behavior is. If "expected" is only an opinion, say so in the report.

## 2. Collect evidence

- Exact reproduction steps from a clean start.
- From a Playwright run: the error message, screenshot, and video or trace in `test-results/<test>/`. Note the paths; attach them when filing.
- Environment: `BASE_URL` (the URL, never credentials), browser and version (Playwright project), OS, app version or commit (`git rev-parse --short HEAD`).
- Frequency: always, or N of M runs.
- Redact tokens, passwords, cookies and personal data from logs and screenshots. Never read `.env` or `.auth/` files.

## 3. Write the report

Save to `docs/bugs/<short-slug>.md`:

```markdown
**Title:** <component>: <what is wrong> when <condition>
**Severity:** <Critical | Major | Minor | Trivial>    **Priority:** <P1..P4>
**Environment:** <URL, browser, OS, build/commit>
**Frequency:** <Always | N/M runs>

## Steps to reproduce
1. ...

## Expected result
<per spec/requirement ID>

## Actual result
<what happens, with the exact error text>

## Evidence
<screenshot / trace / video paths, failing test file:line>

## Notes
<workaround, first seen, suspected area. Mark guesses as guesses>
```

Severity guide: **Critical** = data loss, security, or no workaround for a core flow; **Major** = core flow broken but has a workaround; **Minor** = non-core or cosmetic with impact; **Trivial** = cosmetic.

## 4. File, only after an explicit yes

Show the report and ask where to file it:
- **Jira:** hand the content to the `jira-ticket` skill as type Bug.
- **GitHub issue:** `gh issue create --repo qa-bob/uDemy-spec-kit --title "<title>" --body-file docs/bugs/<slug>.md --label bug`.

Report the created key or issue URL. If the bug has a failing automated test, link it, and keep the test failing until the fix lands.
