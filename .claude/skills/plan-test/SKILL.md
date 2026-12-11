---
name: plan-test
description: Write a risk-based test plan for a feature - scope, test scenarios mapped to requirements, test levels, data and environments. Use when the user asks for a test plan, test strategy, test scenarios or test cases before tests are written.
argument-hint: "Feature, spec folder, Jira ticket or page to plan tests for"
user-invocable: true
---

# Plan tests

## User input

```text
$ARGUMENTS
```

## 1. Find the requirements

Prefer the spec-kit feature folder: `specs/<###-feature>/spec.md` (user stories, acceptance scenarios, functional requirements `FR-###`), plus `plan.md` and `contracts/` for API shape. Otherwise use the Jira ticket or the user's description. List anything ambiguous as an **open question** instead of guessing; if the gaps are large, suggest `/speckit-clarify` first.

## 2. Write the plan

Save to `specs/<feature>/test-plan.md` when a spec-kit folder exists, else `docs/test-plans/<feature>.md`:

```markdown
# Test plan: <feature>

**Source:** <spec path / ticket>    **Author:** <name>    **Date:** <YYYY-MM-DD>

## Scope
In scope: ...   Out of scope: ...

## Risks
| Risk | Likelihood | Impact | Mitigation (which tests) |

## Test levels
| Level | Tool | What it covers |
| Unit / schema | Vitest + Zod | ... |
| API contract / fuzz | Vitest, Schemathesis | ... |
| End-to-end | Playwright (chromium, firefox, webkit) | ... |
| Manual / exploratory | - | ... |

## Scenarios
| ID | Requirement | Scenario (Given / When / Then) | Level | Priority | Tag | Automate? |
| TC-001 | FR-001 | ... | e2e | P1 | @smoke | yes |

## Test data & environments
Accounts, seed data, BASE_URL per environment, feature flags. Name the env vars; never their values.

## Entry / exit criteria
## Open questions
```

## 3. Rules for good scenarios

- Every requirement or acceptance scenario has at least one scenario; every scenario names its requirement.
- Cover happy path, validation/negative, boundaries, permissions/roles, and error states (network failure, server 5xx).
- Put each check at the **lowest level** that can catch it; e2e only for real user journeys.
- Priority: P1 = blocks release (tag `@smoke`), P2 = important, P3 = nice to have.
- Note non-functional checks (accessibility, performance) separately if they're in scope.

## 4. Hand off

Report the file path, the scenario count per level and priority, and any open questions. Next step: `generate-test` to automate the scenarios marked "yes".
