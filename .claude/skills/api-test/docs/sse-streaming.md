# SSE streaming endpoints

Server-Sent Events (`Content-Type: text/event-stream`) send many events over one long-lived HTTP response. That changes how they're tested.

## Why Playwright's `request` isn't enough

`APIRequestContext` (`request.get(...)`) **buffers the whole body** and resolves only when the response ends. For an SSE stream that never ends, the test hangs until the timeout. For one that does end, you lose all timing information (did the first event arrive quickly? were events delivered one by one?).

So: use `request` only to check the **non-streaming** parts (401/403/404 before the stream opens, and headers on streams that close quickly). For the stream itself, use Node's `fetch` with the `readSse` helper below, inside a normal Playwright test.

## Helper: `test/api/helpers/sse.ts`

```ts
export type SseEvent = { event: string; data: string; id?: string; retry?: number };

/**
 * Opens an SSE stream and collects events until `until` returns true, the
 * stream ends, or `timeoutMs` passes. Throws on timeout: a stream that stops
 * short of the expected event is a failure, not a partial pass.
 */
export async function readSse(
  url: string,
  opts: {
    headers?: Record<string, string>;
    until?: (e: SseEvent, all: SseEvent[]) => boolean;
    timeoutMs?: number;
  } = {},
): Promise<{ status: number; headers: Headers; events: SseEvent[]; firstEventMs?: number }> {
  const { headers = {}, until, timeoutMs = 15_000 } = opts;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new Error(`SSE timeout after ${timeoutMs}ms`)), timeoutMs);
  const started = Date.now();
  const events: SseEvent[] = [];
  let firstEventMs: number | undefined;

  try {
    const res = await fetch(url, {
      headers: { Accept: "text/event-stream", ...headers },
      signal: controller.signal,
    });
    if (!res.ok || !res.body) return { status: res.status, headers: res.headers, events };

    const decoder = new TextDecoder();
    let buffer = "";
    for await (const chunk of res.body as unknown as AsyncIterable<Uint8Array>) {
      buffer += decoder.decode(chunk, { stream: true }).replace(/\r\n?/g, "\n");
      let sep: number;
      while ((sep = buffer.indexOf("\n\n")) !== -1) {
        const block = buffer.slice(0, sep);
        buffer = buffer.slice(sep + 2);
        const evt = parseBlock(block);
        if (!evt) continue; // comment / heartbeat
        firstEventMs ??= Date.now() - started;
        events.push(evt);
        if (until?.(evt, events)) {
          controller.abort();
          return { status: res.status, headers: res.headers, events, firstEventMs };
        }
      }
    }
    if (until) throw new Error(`Stream ended after ${events.length} events without the expected event`);
    return { status: res.status, headers: res.headers, events, firstEventMs };
  } finally {
    clearTimeout(timer);
  }
}

function parseBlock(block: string): SseEvent | undefined {
  const data: string[] = [];
  let event = "message";
  let id: string | undefined;
  let retry: number | undefined;
  for (const line of block.split("\n")) {
    if (line === "" || line.startsWith(":")) continue;
    const i = line.indexOf(":");
    const field = i === -1 ? line : line.slice(0, i);
    const value = i === -1 ? "" : line.slice(i + 1).replace(/^ /, "");
    if (field === "data") data.push(value);
    else if (field === "event") event = value;
    else if (field === "id") id = value;
    else if (field === "retry") retry = Number(value);
  }
  return data.length ? { event, data: data.join("\n"), id, retry } : undefined;
}
```

(The `as unknown as` cast types the web stream as async-iterable, which Node supports. It isn't a guardrail violation because it describes a real runtime type and silences no error. Keep it confined to this helper.)

## What to test

**Handshake**
- [ ] `200` and `Content-Type: text/event-stream` (charset optional)
- [ ] `Cache-Control: no-cache` and no compression buffering (`Content-Encoding` absent, or the proxy flushes)
- [ ] Auth negatives happen **before** the stream: 401/403/404 with a normal problem+json body, not an event

**Events**
- [ ] Each event's `data` parses as JSON and matches a Zod schema per `event` type (use a `z.discriminatedUnion` on `type` if the payload carries one)
- [ ] Event order is what the contract promises (e.g. `started` → `progress`* → `completed`)
- [ ] The terminal event arrives (`completed`, `done`, or the documented sentinel such as `[DONE]`), and the stream then closes
- [ ] `id` is present and increasing, if the API supports resume
- [ ] An error mid-stream arrives as the documented `error` event, not a dropped connection

**Timing and resilience**
- [ ] Time to first event is within the documented budget (`firstEventMs`)
- [ ] Heartbeat comments (`: ping`) keep arriving during idle periods, if documented
- [ ] Reconnect with `Last-Event-ID` resumes after that id, without replaying or skipping
- [ ] Client abort mid-stream doesn't break the next request (open a second stream and check it works)

## Spec example

```ts
import { readSse } from "../helpers/sse";
import { WidgetEventSchema } from "../../../src/schemas/widget-event.schema";

test("streams progress then completed for an import @smoke", async ({ token }) => {
  const { status, headers, events, firstEventMs } = await readSse(
    `${process.env.API_BASE_URL}/widgets/import/123/events`,
    { headers: { Authorization: `Bearer ${token}` }, until: (e) => e.event === "completed" },
  );

  expect(status).toBe(200);
  expect(headers.get("content-type")).toMatch(/^text\/event-stream/);
  expect(firstEventMs).toBeLessThan(2_000);
  const parsed = events.map((e) => WidgetEventSchema.parse({ type: e.event, ...JSON.parse(e.data) }));
  expect(parsed.at(-1)?.type).toBe("completed");
  expect(parsed.filter((e) => e.type === "progress").length).toBeGreaterThan(0);
});
```

## Hand probe

```bash
curl -sS -N --max-time 20 "$API_BASE_URL/widgets/import/123/events" \
  -H "Authorization: Bearer $TOKEN" -H "Accept: text/event-stream"
```

`-N` turns off curl's buffering so events print as they arrive. Minting `$TOKEN`: [token-mint.md](token-mint.md).

## Schemathesis

Schemathesis can't meaningfully check streaming bodies. Exclude SSE operations **only** for the `response_schema_conformance` check, with a `guardrail-exception` comment that points here, and make sure these Playwright specs cover them.
