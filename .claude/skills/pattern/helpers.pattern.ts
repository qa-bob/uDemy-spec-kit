// PATTERN: shared API test helpers and fixtures.
// Copy to test/api/helpers/fixtures.ts (specs import test/expect from here).
// When it grows, split auth/factories/assertions into their own files and re-export.
//
// Rules:
// - Secrets come only from environment variables. Never literals, never logged.
// - Factories return VALID data by default; tests override one field to make it invalid.
// - Assertion helpers check exact values. They never widen what counts as passing.
import { test as base, expect, type APIResponse } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { ProblemSchema, type CreateWidget, type Problem } from "../../../src/schemas/widget.schema";
import { WidgetClient } from "../clients/WidgetClient";

// ---------- auth.ts ----------

/** Reads a required env var, failing with a clear message (never prints the value). */
export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing env var ${name}. Set it in .env (see .env.example).`);
  return value;
}

/**
 * Bearer token for the default test user. Either API_TOKEN is preset, or one is
 * minted with client credentials (same flow as .claude/skills/api-test/docs/token-mint.md).
 */
export async function getToken(): Promise<string> {
  if (process.env.API_TOKEN) return process.env.API_TOKEN;
  const res = await fetch(requireEnv("AUTH_TOKEN_URL"), {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: requireEnv("AUTH_CLIENT_ID"),
      client_secret: requireEnv("AUTH_CLIENT_SECRET"),
      ...(process.env.AUTH_AUDIENCE ? { audience: process.env.AUTH_AUDIENCE } : {}),
    }),
  });
  if (!res.ok) throw new Error(`Token mint failed with HTTP ${res.status}`); // status only, no body
  const { access_token } = (await res.json()) as { access_token?: string };
  if (!access_token) throw new Error("Token response had no access_token");
  return access_token;
}

// ---------- factories.ts ----------

/** Valid create payload with unique values. Override fields per test. */
export function buildWidget(overrides: Partial<CreateWidget> = {}): CreateWidget {
  return {
    name: `qa-widget-${randomUUID()}`,
    priceCents: 1999,
    description: "created by automated API test",
    tags: ["qa"],
    ...overrides,
  };
}

// ---------- assertions.ts ----------

/**
 * Asserts an error response: exact status, problem+json body that matches the
 * schema, and the expected error code. Returns the parsed body for further checks.
 */
export async function expectProblem(
  res: APIResponse,
  status: number,
  code: string,
): Promise<Problem> {
  expect(res.status(), await res.text()).toBe(status);
  expect(res.headers()["content-type"]).toMatch(/^application\/(problem\+)?json/);
  const problem = ProblemSchema.parse(await res.json());
  expect(problem.status).toBe(status);
  expect(problem.code).toBe(code);
  return problem;
}

// ---------- fixtures.ts ----------

type ApiFixtures = {
  token: string;
  widgets: WidgetClient;
  /** Ids registered here are deleted after the test, pass or fail. */
  cleanup: { widgets: string[] };
};

export const test = base.extend<ApiFixtures>({
  token: async ({}, use) => {
    await use(await getToken());
  },
  widgets: async ({ request, token }, use) => {
    await use(new WidgetClient(request, { token }));
  },
  cleanup: async ({ widgets }, use) => {
    const registry = { widgets: [] as string[] };
    await use(registry);
    for (const id of registry.widgets) {
      const res = await widgets.delete(id);
      // Teardown must not hide test results, but a failed cleanup is still reported.
      expect.soft([200, 204, 404], `cleanup of widget ${id}`).toContain(res.status());
    }
  },
});

export { expect };
