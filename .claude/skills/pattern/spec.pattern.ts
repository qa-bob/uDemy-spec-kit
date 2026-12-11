// PATTERN: Playwright API spec for one resource.
// Copy to test/api/specs/<resource>.api.spec.ts and rename Widget -> <Resource>.
// Cases come from the OpenAPI contract + .claude/skills/api-test/docs/negative-patterns.md.
// Guardrails: .claude/rules/test-quality-guardrails.md
import { randomUUID } from "node:crypto";
import { WidgetListSchema, WidgetSchema } from "../../../src/schemas/widget.schema";
import { buildWidget, expect, expectProblem, test } from "../helpers/fixtures";

test.describe("POST /widgets", () => {
  test("creates a widget and returns 201 with the stored resource @smoke", async ({
    widgets,
    cleanup,
  }) => {
    const input = buildWidget();

    const res = await widgets.create(input);

    expect(res.status(), await res.text()).toBe(201);
    const body = WidgetSchema.parse(await res.json());
    cleanup.widgets.push(body.id);
    expect(body).toMatchObject({ name: input.name, priceCents: input.priceCents, status: "draft" });
    expect(res.headers()["location"]).toBe(`/widgets/${body.id}`);
  });

  test("rejects a missing name with 422 @negative", async ({ widgets }) => {
    const { name: _omit, ...withoutName } = buildWidget();

    const problem = await expectProblem(await widgets.create(withoutName), 422, "VALIDATION_FAILED");

    expect(problem.errors).toContainEqual(expect.objectContaining({ field: "name" }));
  });

  test("rejects a negative price with 422 @negative", async ({ widgets }) => {
    const problem = await expectProblem(
      await widgets.create(buildWidget({ priceCents: -1 })),
      422,
      "VALIDATION_FAILED",
    );
    expect(problem.errors).toContainEqual(expect.objectContaining({ field: "priceCents" }));
  });

  test("rejects malformed JSON with 400 @negative", async ({ widgets }) => {
    await expectProblem(await widgets.createRaw("{", "application/json"), 400, "MALFORMED_BODY");
  });

  test("rejects a request with no token with 401 @negative", async ({ widgets }) => {
    await expectProblem(await widgets.as({ token: null }).create(buildWidget()), 401, "UNAUTHENTICATED");
  });
});

test.describe("GET /widgets/{id}", () => {
  test("returns 200 with the widget @smoke", async ({ widgets, cleanup }) => {
    const created = WidgetSchema.parse(await (await widgets.create(buildWidget())).json());
    cleanup.widgets.push(created.id);

    const res = await widgets.get(created.id);

    expect(res.status()).toBe(200);
    expect(WidgetSchema.parse(await res.json())).toEqual(created);
  });

  test("returns 404 for an unknown id @negative", async ({ widgets }) => {
    await expectProblem(await widgets.get(randomUUID()), 404, "NOT_FOUND");
  });

  test("returns 400 for a malformed id @negative", async ({ widgets }) => {
    await expectProblem(await widgets.get("not-a-uuid"), 400, "INVALID_ID");
  });
});

test.describe("GET /widgets", () => {
  test("returns a page that matches the list contract @contract", async ({ widgets }) => {
    const res = await widgets.list({ page: 1, pageSize: 5 });

    expect(res.status()).toBe(200);
    const page = WidgetListSchema.parse(await res.json());
    expect(page.pageSize).toBe(5);
    expect(page.items.length).toBeLessThanOrEqual(5);
  });

  test("rejects pageSize above the documented max with 422 @negative", async ({ widgets }) => {
    await expectProblem(await widgets.list({ pageSize: 101 }), 422, "VALIDATION_FAILED");
  });
});
