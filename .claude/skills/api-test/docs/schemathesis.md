# Schemathesis: property-based API fuzzing

Schemathesis reads the OpenAPI document, generates thousands of valid and invalid requests, and checks every response against the contract. It finds the cases nobody thought to list. It complements the hand-written Playwright specs; it doesn't replace them.

Installed version: **4.x**, in the project `.venv`. Confirm flags with `schemathesis run --help`.

## Setup in this repo

- Install: `python3 -m venv .venv && .venv/bin/pip install -r requirements-dev.txt`
- Activate per shell: `source .venv/bin/activate`
- Config: `schemathesis.toml` at the repo root (loaded automatically). Reports go to `test/api/.schemathesis/reports/` (git-ignored).
- Auth header: uncomment `headers = { Authorization = "Bearer ${API_TOKEN}" }` at the **top** of `schemathesis.toml`, above any `[section]`. Get `API_TOKEN` from [token-mint.md](token-mint.md); never write the literal token in the file.

## Running

```bash
# Standard run: all checks, all phases (what npm run test:api:fuzz does)
npm run test:api:fuzz

# Spec from a file (see openapi-fetch.md); base URL needed
schemathesis run test/api/.openapi/openapi.json --url "$API_BASE_URL"

# One operation while investigating (narrowing is fine for triage, not for the CI run)
schemathesis run "$OPENAPI_SCHEMA_URL" --include-path /widgets --include-method POST

# Reproduce a run exactly
schemathesis run "$OPENAPI_SCHEMA_URL" --seed 12345

# Deeper run before a release
schemathesis run "$OPENAPI_SCHEMA_URL" --max-examples 500 --phases examples,coverage,fuzzing,stateful

# CI-friendly reports
schemathesis run "$OPENAPI_SCHEMA_URL" --report junit,html
```

**Phases:** `examples` (examples in the spec), `coverage` (boundary and edge values derived from the schema), `fuzzing` (random generation), `stateful` (chains operations through links, e.g. create then get then delete). Run all four by default.

**Mode:** `--mode all` (default) sends both valid and invalid data. Don't drop to `positive` to make a run pass.

## Checks and what a failure means

| Check | Failure means |
|---|---|
| `not_a_server_error` | The API returned 5xx. Almost always a server bug. |
| `status_code_conformance` | Status not documented for this operation. Server bug or missing spec entry. |
| `content_type_conformance` | Response `Content-Type` not in the spec |
| `response_headers_conformance` | Documented required headers missing or wrong |
| `response_schema_conformance` | Body doesn't match the documented schema |
| `negative_data_rejection` | Invalid input was **accepted** (2xx). Validation is missing. |
| `positive_data_acceptance` | Valid input was **rejected**. Validation is too strict, or the spec is wrong. |
| `missing_required_header` | A required header was omitted and the API didn't reject it |
| `unsupported_method` | Undocumented method didn't return 405 |
| `allow_header_conformance` | 405 without a correct `Allow` header |
| `ignored_auth` | An endpoint documented as secured answered without valid auth. **Security bug.** |
| `object_level_authorization` | One user could reach another's object (BOLA). **Security bug.** |
| `use_after_free` | A deleted resource is still reachable (stateful) |
| `ensure_resource_availability` | A just-created resource isn't reachable (stateful) |

## Triage

For every failure:

1. **Reproduce.** Schemathesis prints a `curl` command for the minimal failing case. Run it by hand (with a fresh `$TOKEN`). Re-run with the printed `--seed` if needed.
2. **Classify:**
   - **Server bug.** The response breaks the spec. File it with `report-bug`, attaching the curl and the check name.
   - **Spec bug.** The server is right and the document is wrong or incomplete. File it against the contract. Don't edit the downloaded spec locally to make the run pass.
   - **Test environment.** Rate limits, shared data, flaky dependency. Fix the environment (`--rate-limit`, dedicated test tenant).
3. **Lock it in.** Turn each confirmed bug into a named Playwright spec in `test/api/specs/` that fails today. When the fix ships, the spec goes green and stays as a regression test.

## Suppressions

`--exclude-checks`, disabling checks in `schemathesis.toml`, `--exclude-path/-method/-operation-id/-by`, `--baseline`, `--suppress-health-check`, lowering `--max-examples` and `--mode positive` all hide failures. They're **forbidden** without a `guardrail-exception` comment (ticket, reason, expiry) as defined in `.claude/rules/test-quality-guardrails.md`. The one standing pattern: SSE operations may skip `response_schema_conformance` (see [sse-streaming.md](sse-streaming.md)).

## Safety

- Run against dev or test environments only. Schemathesis sends thousands of requests, including deletes and malformed data.
- Use a dedicated test tenant and account. Stateful and authorization checks create and delete real data.
- Use `--rate-limit` (e.g. `--rate-limit 50/s`) on shared environments.
- Output sanitization is on by default (`--output-sanitize true`). Keep it on so tokens don't land in reports.
