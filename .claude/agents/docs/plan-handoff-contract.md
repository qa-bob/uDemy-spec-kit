# Plan handoff contract

The agreement between `test-planner` (which writes the plan) and the generators that implement it (`api-test-generator`, `e2e-test-generator`). It makes sure no planned scenario is silently dropped and every test traces back to a requirement. The main session checks both sides when it passes work between agents.

## Flow

```
spec.md / OpenAPI / ticket
        │
  test-planner  ──writes──▶  specs/<feature>/test-plan.md   (or docs/test-plans/<feature>.md)
        │
  main session: checks the plan meets Part A, resolves open questions with the user
        │
  api-test-generator / e2e-test-generator  ──writes──▶ tests + Traceability table (Part B)
        │
  main session: checks Part B, then test-reviewer
```

## Part A: what the planner must hand over

The plan follows the format in `.claude/skills/plan-test/SKILL.md`, plus these requirements.

**Header**
- [ ] Source documents with paths, and the OpenAPI `info.version` if there's an API in scope
- [ ] Plan status: `Draft` (open questions remain) or `Ready` (generators may start)

**Every scenario row has**

| Field | Rule |
|---|---|
| `ID` | `TC-###`, unique within the plan, **never renumbered or reused** once handed off |
| `Requirement` | FR id, acceptance scenario, or `METHOD /path → status`. Never blank. |
| `Scenario` | Given / When / Then, with a concrete expected result (exact status code, visible text, state change) |
| `Level` | `unit` \| `api` \| `e2e` \| `manual` |
| `Priority` | `P1` \| `P2` \| `P3` |
| `Tag` | `@smoke` (all P1), `@negative`, `@contract` or `@regression` |
| `Data` | what must exist first, and who creates it (the test itself, by default) |
| `Automate?` | `yes`, or `no` with a reason |

**Also**
- [ ] For each API operation: the [negative-patterns.md](../../skills/api-test/docs/negative-patterns.md) items that **don't** apply, each with a one-line reason
- [ ] Open questions listed separately. A scenario that depends on one is marked `blocked: Q#`.
- [ ] Env vars needed, by **name** only

The main session doesn't hand a `Draft` plan to a generator unless the user agrees to proceed with the open questions unresolved.

## Part B: what each generator must hand back

A **Traceability** table in its deliverable ([deliverable-boilerplate.md](deliverable-boilerplate.md)), with **one row per plan scenario assigned to it**:

```markdown
| TC | Test | Status | Notes |
|---|---|---|---|
| TC-001 | test/api/specs/widgets.api.spec.ts:12 "creates a widget and returns 201 @smoke" | passing | |
| TC-004 | test/api/specs/widgets.api.spec.ts:40 "rejects a negative price with 422 @negative" | failing: product bug | docs/bugs/widget-negative-price.md |
| TC-009 | - | deferred | blocked: Q2 (is 409 or 422 correct for duplicates?) |
| TC-012 | - | not automated | plan says manual |
```

**Status values:** `passing` · `failing: product bug` · `failing: environment` · `deferred` (with reason) · `not automated` (as planned) · `not run` (with reason).

**Rules**
1. **No silent drops.** Every assigned `TC` appears in the table. The row count must match the plan.
2. **No silent additions.** Extra tests the generator thinks are needed get new IDs `TC-NEW-#` and are listed in Open questions for the planner or user to accept.
3. **Test titles keep the plan's meaning.** Put the `TC` id in a comment above the test (`// TC-004`) so the link survives renames.
4. **Disagreements are reported, not acted on.** If a scenario's expected result looks wrong (contradicts the contract, impossible to observe), the generator implements what the contract says, marks the row, and raises it in Open questions. It doesn't quietly change the expectation.
5. **"Failing: product bug" needs a triage.** Classify it per [failure-triage.md](failure-triage.md) and attach the evidence or a bug draft path.

## Part C: changes after handoff

- The plan is the source of truth. If scope changes, the **planner** updates the plan (new IDs for new scenarios; removed scenarios marked `withdrawn` with the reason, never deleted), then generators update their tests.
- A generator never edits the test plan.
- Re-running a generator on an updated plan returns a full Traceability table again, not just the changes.

## Main session checklist

Before handing a plan to a generator:
- [ ] Every row has all Part A fields; status is `Ready` or the user accepted `Draft`

Before accepting a generator's deliverable:
- [ ] Traceability row count = assigned scenarios
- [ ] Every non-`passing` row has a reason, and product bugs have evidence
- [ ] `TC-NEW-#` rows and expectation disagreements are surfaced to the user
- [ ] Then send the change to `test-reviewer`
