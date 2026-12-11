# Schema-first pitfalls: permissive schemas

A response schema is an assertion. A permissive schema is an assertion that can't fail, so the test passes even when the API returns the wrong thing. Each pitfall below shows the trap, what slips through, and the fix (Zod 4 syntax).

Rule of thumb: **write the schema from the OpenAPI contract, then try to make it pass with a wrong response.** If you can, it's too loose.

## 1. `z.object()` silently strips unknown keys

```ts
z.object({ id: z.uuid() })               // ✗ { id, passwordHash, internalNotes } passes; extras are dropped
z.object({ ... }).loose()                // ✗ same, but keeps the extras
z.object({ ... }).passthrough()          // ✗ v3 name for the same thing
z.strictObject({ id: z.uuid() })         // ✓ unknown keys fail, so leaks and contract drift show up
```

Leaked fields (password hashes, internal ids, other users' data) are exactly what extra-key checks catch. Use `z.strictObject` for every response body. If the contract genuinely allows extra keys (`additionalProperties: true` on purpose), say so in a comment that cites it.

## 2. `z.any()` / `z.unknown()` for a documented field

```ts
metadata: z.any()                                   // ✗ anything passes, including undefined
metadata: z.strictObject({ source: z.string() })    // ✓ as documented
metadata: z.record(z.string(), z.string())          // ✓ if it really is a free-form string map
```

## 3. `.optional()` / `.nullable()` everywhere

```ts
name: z.string().optional().nullable()    // ✗ missing, null and "" all pass
name: z.string().min(1)                   // ✓ required, non-empty
deletedAt: z.iso.datetime().nullable()    // ✓ always present, may be null (contract says nullable)
nickname: z.string().optional()           // ✓ may be absent (contract says not required)
```

Optional (key may be missing) and nullable (key present, value `null`) are different contracts. Copy exactly what the spec says, field by field. "The API sometimes omits it" is a bug to report, not a reason for `.optional()`.

## 4. Bare `z.string()` / `z.number()` where the contract is narrower

```ts
id: z.string()                      // ✗   id: z.uuid()
email: z.string()                   // ✗   email: z.email()
createdAt: z.string()               // ✗   createdAt: z.iso.datetime({ offset: true })
status: z.string()                  // ✗   status: z.enum(["draft", "active", "archived"])
count: z.number()                   // ✗   count: z.int().nonnegative()   (z.number() accepts 1.5, NaN-like edge cases)
name: z.string()                    // ✗   name: z.string().min(1).max(120)
tags: z.array(z.string())           // ✗   tags: z.array(z.string().min(1)).max(20)
```

## 5. `.default()` and `.catch()` invent data

```ts
status: WidgetStatus.default("draft")     // ✗ a MISSING status now parses as "draft"
status: WidgetStatus.catch("draft")       // ✗ an INVALID status now parses as "draft"
status: WidgetStatus                      // ✓
```

Defaults belong in request builders and app code, never in response validation.

## 6. `z.coerce` hides wrong types

```ts
priceCents: z.coerce.number()   // ✗ "1999" (string) passes; the API sent the wrong type
priceCents: z.int()             // ✓
```

Only coerce where the wire format really is a string (e.g. query params), never on JSON response fields.

## 7. Unions that swallow everything

```ts
z.union([WidgetSchema, z.object({})])                 // ✗ {} matches, so any object passes
z.union([SuccessSchema, ProblemSchema])               // ✗ in a happy-path test, an error body passes
z.discriminatedUnion("type", [A, B])                  // ✓ when the contract has a discriminator
```

In a test, parse with the schema for the response you **expect**. A 201 test parses `WidgetSchema`; a 422 test parses `ProblemSchema`.

## 8. `safeParse` and ignore

```ts
WidgetSchema.safeParse(body)                                    // ✗ result discarded; never fails
const r = WidgetSchema.safeParse(body); if (r.success) { ... }  // ✗ assertions skipped on failure
WidgetSchema.parse(body)                                        // ✓ throws with the exact path and issue
```

Use `safeParse` only in schema **unit** tests, where you assert on `success` and `error.issues`.

## 9. Arrays that may be empty when they shouldn't be

```ts
expect(WidgetListSchema.parse(body).items)   // passes with []: is an empty list really correct here?
```

If the test created data, assert it's in the list (`toContainEqual(expect.objectContaining({ id }))`). A schema proves the shape, not the content.

## 10. Hand-written duplicates

```ts
type Widget = { id: string; name: string }        // ✗ drifts from the schema
type Widget = z.infer<typeof WidgetSchema>        // ✓
const CreateWidgetSchema = WidgetSchema.pick({...})   // ✓ request derived from response
```

## 11. Copying the server's behavior instead of the contract

Generating a schema from a sample response (or from the server's own types) bakes today's bugs into the test. Write it from the OpenAPI document ([openapi-fetch.md](openapi-fetch.md)). When the contract is thin (no formats, no enums, everything optional), file that as a contract gap; don't inherit the looseness.

## Self-check before committing a schema

- [ ] `z.strictObject` for every response object
- [ ] No `any`, `unknown`, `coerce`, `default`, `catch`, `loose`, `passthrough`
- [ ] Every optional or nullable traces to the contract
- [ ] Every id, email, date, enum, bounded string and integer uses the narrow type
- [ ] An error-body schema exists for the operation's error responses
- [ ] A schema unit test proves at least one **wrong** response fails to parse
