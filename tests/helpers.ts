import { vi } from "vitest";

type FetchArgs = [input: string | URL | Request, init?: RequestInit];

/** `{ data }` envelope, as returned by every API endpoint. */
export function dataResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify({ data }), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

/** Sends the body verbatim — paginated endpoints answer `{ data, meta }` at the top level. */
export function rawResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export function errorResponse(
  status: number,
  error: { code: string; message: string; details?: Array<{ field?: string; message: string }>; requestId?: string },
): Response {
  return new Response(JSON.stringify({ error }), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export function emptyResponse(status = 204): Response {
  return new Response(null, { status });
}

/**
 * Replaces `globalThis.fetch` with a queue of canned responses and returns the spy
 * so tests can assert on the URL, method, headers and body that were sent.
 */
export function installFetch(responses: Response[]) {
  const fetchMock = vi.fn(async (input: string | URL | Request, init?: RequestInit) => {
    // The client always passes a path plus options; keep them for `sentRequest`.
    void input;
    void init;
    const next = responses.length > 1 ? responses.shift() : responses[0];
    if (!next) throw new Error("No response queued for fetch.");
    return next;
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

export type FetchMock = ReturnType<typeof installFetch>;

/** The request the api client made, with headers normalised to a plain object. */
export function sentRequest(mock: FetchMock, index = 0): { url: string; method: string; headers: Record<string, string>; body?: BodyInit } {
  const [input, init = {}] = mock.mock.calls[index] as FetchArgs;
  return {
    url: String(input),
    method: init.method ?? "GET",
    headers: (init.headers ?? {}) as Record<string, string>,
    body: init.body ?? undefined,
  };
}