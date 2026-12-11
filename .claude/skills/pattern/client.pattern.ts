// PATTERN: API client for one resource.
// Copy to test/api/clients/<Resource>Client.ts and rename Widget -> <Resource>.
//
// Rules:
// - One method per OpenAPI operation, named after the operation.
// - Return the raw APIResponse. Clients NEVER assert, never throw on non-2xx,
//   never retry, never swallow errors. Specs decide what is correct.
// - Paths and query params are built here, once. Specs never hand-build URLs.
// - Auth is a constructor argument, so specs can test with no or bad tokens.
import type { APIRequestContext, APIResponse } from "@playwright/test";
import type { CreateWidget } from "../../../src/schemas/widget.schema";

export type AuthOption = { token?: string | null };

export class WidgetClient {
  constructor(
    private readonly request: APIRequestContext,
    private readonly auth: AuthOption = {},
  ) {}

  /** Same client, different credentials: for 401/403 tests. */
  as(auth: AuthOption): WidgetClient {
    return new WidgetClient(this.request, auth);
  }

  private headers(extra: Record<string, string> = {}): Record<string, string> {
    const h: Record<string, string> = { Accept: "application/json", ...extra };
    if (this.auth.token) h.Authorization = `Bearer ${this.auth.token}`;
    return h;
  }

  /** GET /widgets */
  list(params: { page?: number; pageSize?: number; status?: string } = {}): Promise<APIResponse> {
    return this.request.get("/widgets", {
      headers: this.headers(),
      params: Object.fromEntries(
        Object.entries(params).filter(([, v]) => v !== undefined),
      ) as Record<string, string | number>,
    });
  }

  /** GET /widgets/{id} */
  get(id: string): Promise<APIResponse> {
    return this.request.get(`/widgets/${encodeURIComponent(id)}`, { headers: this.headers() });
  }

  /** POST /widgets: `body` is unknown on purpose so negative tests can send invalid payloads. */
  create(body: CreateWidget | unknown): Promise<APIResponse> {
    return this.request.post("/widgets", { headers: this.headers(), data: body });
  }

  /** POST /widgets with a raw body and content type, for 400/415 tests. */
  createRaw(raw: string, contentType: string): Promise<APIResponse> {
    return this.request.post("/widgets", {
      headers: this.headers({ "Content-Type": contentType }),
      data: raw,
    });
  }

  /** DELETE /widgets/{id} */
  delete(id: string): Promise<APIResponse> {
    return this.request.delete(`/widgets/${encodeURIComponent(id)}`, { headers: this.headers() });
  }
}
