---
name: api-test
description: API rules for Playwright specs, clients, Zod schemas, helpers, and Schemathesis. Use when writing, generating, reviewing or running API tests - endpoint specs, API client classes, response schemas, auth/test-data helpers, SSE streams, or OpenAPI fuzzing.
argument-hint: "Endpoint, resource, OpenAPI operation or test file"
user-invocable: true
---

# API testing

## User input

```text
$ARGUMENTS
```

## API test generation guidelines

### Where things go

| Piece | Location | Pattern to copy |
|---|---|---|
| Zod response/request schemas | `src/schemas/<resource>.schema.ts` | [.claude/pattern/schema.pattern.ts](../../pattern/schema.pattern.ts) |
| API client (one class per resource) | `test/api/clients/<Resource>Client.ts` | [.claude/pattern/client.pattern.ts](../../pattern/client.pattern.ts) |
| Helpers (auth, data factories, error-body asserts, SSE) | `test/api/helpers/*.ts` | [.claude/pattern/helpers.pattern.ts](../../pattern/helpers.pattern.ts) |
| Playwright API specs | `test/api/specs/<resource>.api.spec.ts` | [.claude/pattern/spec.pattern.ts](../../pattern/spec.pattern.ts) |
| Schema unit tests (offline) | `test/api/<resource>.schema.test.ts` (Vitest) | `test/api/example.schema.test.ts` |
| Fuzzing config | `schemathesis.toml` | [schemathesis.md](docs/schemathesis.md) |

Before generating anything, copy from `.claude/pattern/` and rename `Widget`/`widgets` to the real resource. Do not invent a new structure.

### Order of work

1. **Fetch the contract.** Get the OpenAPI document and read the operation: path, method, parameters, request body, every documented status code and its response schema. See [openapi-fetch.md](docs/openapi-fetch.md). No contract means ask; don't reverse-engineer "correct" from current behavior.
2. **Schema first.** Write the Zod schema from the contract before any spec. Make it strict and avoid the traps in [schema-first-pitfalls.md](docs/schema-first-pitfalls.md). Add the error-body schema too: a negative test needs something to assert against.
3. **Client.** Add or extend the resource client. Clients send requests and return the raw `APIResponse`. They **do not assert**, and they never hide a non-2xx status.
4. **List the test cases** before writing them. Every documented status code gets at least one case. Walk the whole [negative-patterns.md](docs/negative-patterns.md) checklist and write down why each item that doesn't apply has been dropped.
5. **Specs.** One `test.describe` per operation (`GET /widgets/{id}`). Each test:
   - asserts the **exact** status code (`toBe(201)`, never a range);
   - parses the body with the Zod schema (`Schema.parse(await res.json())`) so contract drift fails loudly;
   - asserts the specific values that matter (the echoed field, the error code), not just "has a body";
   - for errors, asserts the error-body schema **and** the error code/field, not only the status.
6. **Data and isolation.** Each test creates what it needs through a factory helper and cleans up in `afterEach`/fixture teardown. No reliance on pre-existing records, ordering or other tests. Unique values come from `crypto.randomUUID()`.
7. **Auth.** Tokens come from the auth helper (env-driven), never literals. For hand-checking an endpoint first, use [token-mint.md](docs/token-mint.md).
8. **Streaming endpoints** (`text/event-stream`): follow [sse-streaming.md](docs/sse-streaming.md). Playwright's `request` buffers the whole body, so SSE needs the streaming helper.
9. **Fuzz.** Once specs pass, run Schemathesis against the same OpenAPI document ([schemathesis.md](docs/schemathesis.md)) and turn every real finding into a named regression spec.
10. **Self-review** against [rubric.md](docs/rubric.md) before reporting done. Any guardrail violation is an automatic fail.

### Naming

- Spec files: `<resource>.api.spec.ts`. The `.api.spec.ts` suffix keeps them out of Vitest (`*.test.ts`) and out of the e2e browser projects.
- Test titles read as behavior with the status: `"returns 404 for an unknown id"`, `"rejects a missing name with 422"`.
- Tags: `@smoke` for the happy path of each critical operation, `@negative` for error cases, `@contract` for schema-only checks.

### Running

| Want | Command |
|---|---|
| API specs | `npx playwright test --project=api` |
| One operation | `npx playwright test --project=api -g "GET /widgets"` |
| Schema unit tests | `npx vitest run test/api` |
| Fuzzing | `source .venv/bin/activate && npm run test:api:fuzz` |
| Types | `npm run typecheck` |

The `api` Playwright project must exist in `playwright.config.ts` (`testDir: "test/api/specs"`, `baseURL: process.env.API_BASE_URL`, no `storageState`, no dependency on the browser `setup` project). If it's missing, add it before running specs.

Never read `.env`, `.env.*` or anything under `.auth/`. If a variable such as `API_BASE_URL`, `OPENAPI_SCHEMA_URL` or `API_TOKEN` is missing, name it and ask the user to set it.

## Suppressions

Suppressing a failure is **forbidden by default**. That includes skipping, `.fixme`, `.fail`, loosened assertions, status ranges, `try/catch` around assertions, `@ts-ignore`, `as any`, permissive schemas, `--exclude-checks` and Schemathesis baselines. The full list, the only allowed exception format and how to review exceptions are in [.claude/rules/test-quality-guardrails.md](../../rules/test-quality-guardrails.md). Read it before generating or changing any API test, and follow it over anything in this skill that seems to conflict.

When a test fails because the API is wrong, leave it failing and use the `report-bug` skill.

## Docs index

All in [.claude/skills/api-test/docs/](docs/):

| Doc | Read it when |
|---|---|
| [openapi-fetch.md](docs/openapi-fetch.md) | Getting the OpenAPI document and reading an operation from it |
| [token-mint.md](docs/token-mint.md) | Minting a JWT with curl for hand probes of an endpoint |
| [negative-patterns.md](docs/negative-patterns.md) | Listing test cases: the checklist of negatives to walk for every operation |
| [sse-streaming.md](docs/sse-streaming.md) | Testing `text/event-stream` endpoints |
| [schemathesis.md](docs/schemathesis.md) | Running and triaging property-based fuzzing |
| [schema-first-pitfalls.md](docs/schema-first-pitfalls.md) | Writing Zod schemas: permissive-schema traps that let bad responses pass |
| [rubric.md](docs/rubric.md) | Scoring generated API tests before calling them done (also used in PR review) |
