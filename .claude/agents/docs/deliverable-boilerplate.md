# Deliverable boilerplate

Every agent ends its run with **one** final message in this format. The main session only sees this message, not the agent's tool output, so it has to stand on its own: what was done, what's true now, and what still needs a human.

## Rules

- **Report, don't narrate.** Results and evidence, not the story of how you got there.
- **Be exact about status.** "Passed" means you ran it and saw it pass. Anything you didn't run is listed as **not run**, with the reason.
- **No hedged success.** If something is partial or blocked, say so in the Status line.
- **Paths are repo-relative,** with `file:line` where it helps.
- **Never include secrets,** tokens, `.env` values or personal data, even in command output you paste.
- Leave out empty sections, except Status, Summary and Needs approval, which always appear (write "None" if there's nothing).

## Template

```markdown
# <Agent name>: <task in a few words>

**Status:** Done | Partial | Blocked | Not a <test problem / bug>: <one-line reason>
**Inputs:** <spec path, test plan, PR number, failing test: what you were given>

## Summary
<2 to 4 sentences: the outcome and the one thing the reader most needs to know>

## Changes
| File | Change |
|---|---|
| test/api/specs/widgets.api.spec.ts | new: 9 tests for POST/GET /widgets |

## Verification
| Command | Result |
|---|---|
| `npm run typecheck` | pass |
| `npx playwright test --project=api test/api/specs/widgets.api.spec.ts` | 8 passed, 1 failed (see Findings) |
| `npm run test:api:fuzz` | not run: needs user approval |

## Findings
<Ranked most severe first. Each: what, where (file:line or endpoint), evidence, classification from failure-triage.md>

## Traceability
<Generators only: the table required by plan-handoff-contract.md>

## Needs approval
<Actions the agent was not allowed to take, written so the main session can ask the user directly:
"Commit these 4 files", "File docs/bugs/widget-negative-price.md as a Jira Bug in QA",
"Add guardrail-exception at widgets.api.spec.ts:42 for QA-311", or "None">

## Open questions
<Things only the user or the product owner can answer>

## Memory updates
<Entries added, changed or deleted under .claude/agent-memory/ (see agent-memory-protocol.md), or "None">

## Next step
<The single most useful next action, and which skill or agent does it>
```

## Status meanings

| Status | Use when |
|---|---|
| **Done** | Everything asked for is complete and verified |
| **Partial** | Some of it is complete and verified; the rest is listed with why |
| **Blocked** | Couldn't proceed: missing contract, env var, approval or access. Say exactly what would unblock it. |
| **Not a …** | The premise was wrong, e.g. a "bug" that is a test problem, or a "flaky test" that fails every time |
