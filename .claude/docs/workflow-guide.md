# Workflow guide

How work moves through this repo, from idea to merged PR, and which skill or agent does each step. The `workflow` skill (`/workflow`) walks you through it interactively; this guide is the reference.

## Two tracks

| Track | Use for | Starts at |
|---|---|---|
| **Feature** | New behavior that needs a spec | `/speckit-specify` |
| **Fix / small change** | Bug fix, test-only work, chore, docs | `/create-branch` |

Not sure where to begin? Run `/qa-wizard`.

## Stages

| # | Stage | Skill | Agent that can help | Output |
|---|---|---|---|---|
| 0 | Ticket (optional) | `jira-ticket` | | Jira key |
| 1 | Specify and clarify | `/speckit-specify`, `/speckit-clarify` | | `specs/<###-feature>/spec.md` |
| 2 | Plan and tasks | `/speckit-plan`, `/speckit-tasks`, `/speckit-analyze` | | `plan.md`, `tasks.md` |
| 3 | Test plan | `plan-test` | `test-planner` | `specs/<feature>/test-plan.md` |
| 4 | Branch (fix track) | `create-branch` | | non-`main` branch |
| 5 | Implement | `/speckit-implement` or direct edits | | source changes |
| 6 | Write tests | `api-test`, `generate-test` | `api-test-generator`, `e2e-test-generator` | tests + Traceability table |
| 7 | Run and triage | `e2e-test`, `heal-test`, `report-bug` | `failure-analyzer`, `test-healer`, `bug-reporter` | green run, or filed bugs |
| 8 | Check coverage | | `coverage-gatekeeper` | PASS / FAIL / INCOMPLETE |
| 9 | Tidy | `clean-code` | | behavior-preserving cleanup |
| 10 | Commit | `commit` | | Conventional Commit |
| 11 | Open PR | `pr-review` (open) | | PR URL |
| 12 | Review | `pr-review` (review) | `pr-reviewer`, `test-reviewer` | verdict + draft review |

Fix-track work skips stages 1 and 2; the bug report or ticket is the requirement.

## Gates

Don't move past a gate on a "no".

- **Before implementing (5):** a spec and test plan exist (feature track), or the bug or ticket is clear (fix track).
- **Before committing (10):** `npm run typecheck`, `npm test` and `npm run test:e2e:chromium` are green, or the remaining failures are filed product bugs you've accepted. `coverage-gatekeeper` is PASS.
- **Before opening a PR (11):** working tree clean, branch pushed.

## Who does what

- **Skills** are instructions the main session follows, and they're where you confirm things.
- **Agents** are specialists the main session hands work to. They run on their own and return one report in a fixed format.
- **Agents never** commit, push, file Jira tickets or GitHub issues, post PR comments, install packages or run Schemathesis. They put those under **Needs approval** in their report, and the main session asks you.

Shared agent protocols are in [.claude/agents/docs/](../agents/docs/):
[plan handoff](../agents/docs/plan-handoff-contract.md) · [failure triage](../agents/docs/failure-triage.md) · [deliverable format](../agents/docs/deliverable-boilerplate.md) · [memory](../agents/docs/agent-memory-protocol.md)

## Rules that always apply

- [Test quality guardrails](../rules/test-quality-guardrails.md): no suppressing a failure to get a green run. A genuine exception needs a ticket, a reason and an expiry date, and your approval.
- Never read or commit `.env`, `.env.*` or anything under `.auth/`.
- A failing test caused by a product bug stays failing until the bug is fixed.

## Where things live

| What | Where |
|---|---|
| Specs, plans, test plans | `specs/<###-feature>/` |
| Skills | `.claude/skills/<name>/SKILL.md` |
| Agents | `.claude/agents/<name>.md` |
| API test templates | `.claude/pattern/` |
| API docs (OpenAPI, Schemathesis, negatives, rubric) | `.claude/skills/api-test/docs/` |
| Bug reports / Jira drafts | `docs/bugs/`, `docs/jira/` |
| Agent memory | `.claude/agent-memory/` |
| Precedents | [.claude/docs/precedents/](precedents/) |

## Precedents

[precedents/](precedents/) is for recorded decisions that should guide future work, such as "we assert 422, not 400, for validation errors" or "SSE operations skip one Schemathesis check, and here's why". It's empty for now. Add a short file per decision with the date, the decision, the reason and who approved it.
