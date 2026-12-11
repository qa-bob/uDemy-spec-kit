---
name: workflow
description: Take a feature or fix from idea to pull request, chaining the spec-kit skills with the QA skills in order - specify, plan, test plan, branch, implement, test, heal, commit, PR - with a checkpoint after each stage. Use when the user wants the whole end-to-end delivery flow, or asks "what's the process" for shipping a change.
argument-hint: "Feature or fix description, or a Jira key"
user-invocable: true
---

# Delivery workflow

## User input

```text
$ARGUMENTS
```

Run the stages in order. After each one, give a 2 or 3 line status and **wait for the user's go-ahead** before the next stage. The user can skip stages or stop at any point. Keep a running checklist in your replies so everyone can see where things stand.

## Pick the track

- **Feature** (new behavior that needs a spec): full track below.
- **Fix / small change** (bug, test-only, chore): skip stages 1 and 2. Start at stage 3 with `create-branch`, and use the bug report or ticket as the requirements.

## Stages

| # | Stage | Skill | Done when |
|---|---|---|---|
| 0 | Ticket | `jira-ticket` (optional) | ticket key exists, or the user says none |
| 1 | Specify | `/speckit-specify` (creates branch + `specs/###-name/`) | `spec.md` written |
| 1b | Clarify | `/speckit-clarify` | no open `[NEEDS CLARIFICATION]` markers |
| 2 | Plan | `/speckit-plan`, then `/speckit-tasks` | `plan.md`, `tasks.md` exist |
| 2b | Consistency | `/speckit-analyze` | no critical findings |
| 3 | Test plan | `plan-test` | `specs/<feature>/test-plan.md` written |
| 3b | Branch (fix track) | `create-branch` | on a non-main branch |
| 4 | Implement | `/speckit-implement` (feature) or direct edits (fix) | tasks checked off |
| 5 | Tests | `generate-test`, `api-test` | every P1/P2 scenario automated |
| 6 | Run | `npm run typecheck`, `npm test`, `e2e-test` | all green |
| 6b | Heal / report | `heal-test`; real defects go to `report-bug` | failures fixed or filed |
| 7 | Tidy | `clean-code` | checks still green |
| 8 | Commit | `commit` | committed with Conventional Commit message |
| 9 | PR | `pr-review` (open) | PR URL returned |
| 10 | Review | `pr-review` (review) | review verdict recorded |

## Gates (do not pass with a "no")

- Before **4**: spec and test plan exist (feature track) or the bug/ticket is clear (fix track).
- Before **8**: typecheck, unit/API tests and Chromium e2e are green, or remaining failures are filed bugs the user accepts.
- Before **9**: working tree clean and branch pushed.

Every outward action - pushing, opening a PR, creating tickets or issues, posting review comments - keeps the confirmation its own skill requires. Approving the workflow does not approve those.

## At the end

Summarize: spec path, test plan path, tests added (counts by level), bugs filed, commit SHAs, PR URL, and anything left open.
