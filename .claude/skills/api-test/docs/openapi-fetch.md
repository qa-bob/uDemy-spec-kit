# Fetching and reading the OpenAPI document

The OpenAPI document is the source of truth for API tests: Zod schemas, expected status codes and Schemathesis runs all come from it. Get it first, keep a pinned copy, and read the operation before writing anything.

## 1. Fetch it

The URL comes from `OPENAPI_SCHEMA_URL` (set in `.env`; never read that file, just use the variable).

```bash
mkdir -p test/api/.openapi
curl -fsSL "$OPENAPI_SCHEMA_URL" \
  -H "Accept: application/json" \
  -o test/api/.openapi/openapi.json
```

- Spec behind auth? Add `-H "Authorization: Bearer $TOKEN"` (mint one with [token-mint.md](token-mint.md)).
- YAML only? Save as `openapi.yaml`. To get JSON for jq: `npx --yes js-yaml test/api/.openapi/openapi.yaml > test/api/.openapi/openapi.json`.
- `-f` makes curl fail on HTTP errors, so you don't save an HTML error page as "the spec".
- `test/api/.openapi/` is a local cache. Add it to `.gitignore` unless the team decides to commit a pinned copy.

## 2. Pin and record what you tested against

```bash
jq -r '.openapi, .info.title, .info.version' test/api/.openapi/openapi.json
shasum -a 256 test/api/.openapi/openapi.json
```

Put the `info.version` (and hash, if the version isn't bumped reliably) in the PR description and test plan. When tests and the server disagree, this tells you whether the contract changed.

## 3. Find the operation

```bash
SPEC=test/api/.openapi/openapi.json

# All operations: METHOD path operationId
jq -r '.paths | to_entries[] | .key as $p | .value | to_entries[]
  | select(.key | test("get|post|put|patch|delete")) | "\(.key|ascii_upcase) \($p) \(.value.operationId // "-")"' "$SPEC"

# One operation in full
jq '.paths["/widgets/{id}"].get' "$SPEC"

# Its documented status codes (each one needs a test)
jq -r '.paths["/widgets"].post.responses | keys[]' "$SPEC"

# Resolve a $ref'd schema
jq '.components.schemas.Widget' "$SPEC"
```

## 4. What to extract per operation

Write these down before writing the Zod schema or spec:

- [ ] Path and query parameters: type, format, required, min/max, enum, default
- [ ] Request body: content type, required fields, formats, limits, `additionalProperties`
- [ ] Every response code and its body schema, **including error responses**
- [ ] Response headers (`Location`, pagination, rate-limit, `ETag`)
- [ ] Security scheme and scopes (`security`, `components.securitySchemes`)
- [ ] `nullable` / `type: [x, "null"]` vs not-required: they mean different things
- [ ] `additionalProperties`: if it's missing, OpenAPI allows extra keys. Decide with the team whether tests should be strict (default here: yes)
- [ ] `deprecated: true` operations

## 5. When the spec is wrong or thin

- Missing error responses, no formats, everything optional: don't paper over it in Zod. List the gaps as open questions, and file a ticket (`jira-ticket`) against the API contract.
- Server behavior differs from the spec: the spec wins in tests. The difference is a bug in the server or the spec; report it (`report-bug`), don't edit the downloaded document to match.
