import { describe, expect, it } from "vitest";
import { UserSchema } from "../../src/schemas/example.schema";

describe("UserSchema", () => {
  it("accepts a valid user", () => {
    const result = UserSchema.safeParse({
      id: "3f2b8c1e-9a4d-4e6b-8c2a-1d5e7f9a0b3c",
      email: "test@example.com",
      name: "Test User",
      createdAt: "2026-12-11T17:00:00Z",
    });
    expect(result.success).toBe(true);
  });

  it("rejects an invalid email", () => {
    const result = UserSchema.safeParse({
      id: "3f2b8c1e-9a4d-4e6b-8c2a-1d5e7f9a0b3c",
      email: "not-an-email",
      name: "Test User",
      createdAt: "2026-12-11T17:00:00Z",
    });
    expect(result.success).toBe(false);
  });
});
