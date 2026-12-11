// PATTERN: Zod schemas for one API resource.
// Copy to src/schemas/<resource>.schema.ts and rename Widget -> <Resource>.
// Write it from the OpenAPI contract, not from a sample response.
// Pitfalls: .claude/skills/api-test/docs/schema-first-pitfalls.md
import { z } from "zod";

// Enums match the contract exactly. A plain z.string() would accept anything.
export const WidgetStatus = z.enum(["draft", "active", "archived"]);

// strictObject: unknown keys FAIL, so new or leaked fields are noticed.
export const WidgetSchema = z.strictObject({
  id: z.uuid(),
  name: z.string().min(1).max(120),
  status: WidgetStatus,
  priceCents: z.int().nonnegative(),
  // Nullable only where the contract says so. Optional only where it may be absent.
  description: z.string().max(2000).nullable(),
  tags: z.array(z.string().min(1)).max(20),
  createdAt: z.iso.datetime({ offset: true }),
  updatedAt: z.iso.datetime({ offset: true }),
});
export type Widget = z.infer<typeof WidgetSchema>;

// Request bodies: derive from the response schema so they can't drift apart.
export const CreateWidgetSchema = WidgetSchema.pick({
  name: true,
  priceCents: true,
  description: true,
  tags: true,
}).partial({ description: true, tags: true });
export type CreateWidget = z.infer<typeof CreateWidgetSchema>;

// List envelope with pagination, as documented.
export const WidgetListSchema = z.strictObject({
  items: z.array(WidgetSchema),
  page: z.int().positive(),
  pageSize: z.int().positive().max(100),
  total: z.int().nonnegative(),
});

// Error body (RFC 9457 problem+json shown; match your API's real error contract).
// Every negative test asserts this, not just the status code.
export const ProblemSchema = z.strictObject({
  type: z.string(),
  title: z.string().min(1),
  status: z.int().min(400).max(599),
  detail: z.string().optional(),
  instance: z.string().optional(),
  code: z.string().min(1),
  errors: z
    .array(z.strictObject({ field: z.string().min(1), message: z.string().min(1) }))
    .optional(),
});
export type Problem = z.infer<typeof ProblemSchema>;
