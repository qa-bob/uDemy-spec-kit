# Negative patterns: checklist for listing test cases

Read this **while listing test cases** for an operation, before writing specs. Walk every section. For each item, either list a test case or write one line on why it doesn't apply ("no query params", "public endpoint"). Silence isn't allowed: a skipped item with no reason counts as a coverage gap in [rubric.md](rubric.md).

Each negative test asserts the **exact** status, the error-body schema **and** the error code or field (use `expectProblem`). Expected statuses below are the usual conventions; the OpenAPI document wins where it differs.

## Authentication (401)
- [ ] No `Authorization` header
- [ ] Empty or malformed header (`Bearer`, `Bearer `, `Basic xyz`, `Token abc`)
- [ ] Not a JWT (`Bearer not.a.jwt`)
- [ ] Tampered signature (one character changed)
- [ ] Expired token
- [ ] Token for the wrong audience or issuer
- [ ] `alg: none` / unsigned token
- [ ] 401 response carries a `WWW-Authenticate` header, if the API documents one

## Authorization (403 / 404)
- [ ] Valid token, missing required scope or role
- [ ] Read-only role attempting a write
- [ ] **Another user's or tenant's resource** (BOLA/IDOR): must be 403 or 404 per contract, never 200
- [ ] Admin-only fields set by a non-admin (mass assignment: `role`, `ownerId`, `status`, `price`)

## Path parameters (400 / 404)
- [ ] Well-formed id that doesn't exist: 404
- [ ] Malformed id (`not-a-uuid`, `123` when uuid expected, `../`, empty): 400
- [ ] Deleted resource: 404 or 410
- [ ] Case and encoding (`%2F`, trailing slash), if routing is case- or slash-sensitive

## Query parameters (400 / 422)
- [ ] Unknown param: ignored or rejected, per contract
- [ ] Wrong type (`page=abc`), negative, zero
- [ ] Above documented max (`pageSize=101`), at max, at max+1
- [ ] Invalid enum value for filters and `sort`
- [ ] Repeated param (`?status=a&status=b`)

## Request body (400 / 415 / 422 / 413)
- [ ] Missing body; empty object `{}`
- [ ] Malformed JSON (`{`): 400
- [ ] Wrong `Content-Type` (`text/plain`, missing): 415
- [ ] Each **required** field missing (one test per field, or a table-driven test)
- [ ] Each field `null`, where it isn't nullable
- [ ] Wrong types: string for number, number for string, object for array
- [ ] Empty string and whitespace-only for required strings
- [ ] Length boundaries: min-1, min, max, max+1
- [ ] Numeric boundaries: min-1, min, max, max+1, `0`, negative, float where int expected, huge numbers
- [ ] Format violations: email, uuid, date-time, URL
- [ ] Invalid enum value, wrong case (`ACTIVE` vs `active`)
- [ ] Unknown / extra fields: rejected or ignored, per `additionalProperties`
- [ ] Read-only fields sent (`id`, `createdAt`): ignored or rejected, never applied
- [ ] Oversized payload: 413
- [ ] Unicode, emoji, RTL text and very long strings stored and returned unchanged
- [ ] Injection-shaped strings (`' OR 1=1 --`, `<script>`, `{{7*7}}`, `${jndi:...}`): stored as plain text or rejected, never executed, no 500

## Method and headers (405 / 406)
- [ ] Unsupported method on the path: 405, with an `Allow` header
- [ ] `Accept` the API can't produce: 406, if the contract documents it

## State and conflicts (409 / 412 / 422)
- [ ] Duplicate create (unique field already used): 409
- [ ] Invalid state transition (archive an archived item, edit a locked item)
- [ ] Stale update with `If-Match` / `ETag` mismatch: 412
- [ ] Idempotency: same `Idempotency-Key` twice returns the same result, with no duplicate created
- [ ] Delete then get: 404. Delete twice: 404 or 204 per contract.
- [ ] Concurrent updates to the same resource: no lost update, no 500

## Pagination and lists
- [ ] Page past the end: 200 with empty `items`, not 404 or 500
- [ ] Filters that match nothing: 200 with empty list
- [ ] `total` and page math stay consistent across pages

## Limits and resilience (429 / 503)
- [ ] Rate limit: 429 with `Retry-After`, if documented (run sparingly and never against shared prod)
- [ ] Slow or long streams time out cleanly (SSE: [sse-streaming.md](sse-streaming.md))

## Every error response
- [ ] Matches the error schema (`ProblemSchema`) and has `Content-Type: application/problem+json` (or the documented type)
- [ ] Carries a stable error **code** and the offending **field**, not just a message
- [ ] **No leaks:** no stack traces, SQL, file paths, internal hostnames, framework versions or other users' data
- [ ] Never a 500 for bad client input. A 5xx in any negative test is a bug: report it, don't assert it.
