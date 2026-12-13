import "server-only";

export const API_BASE_URL = (process.env.API_BASE_URL ?? "https://51.21.15.38").replace(/\/+$/, "");
export const API_V1 = `${API_BASE_URL}/api/v1`;

export interface BackendRequest {
  method?: string;
  token?: string | null;
  body?: BodyInit | null;
  headers?: HeadersInit;
  signal?: AbortSignal;
}

/** Server-side call to the ReValuate API. Never exposed to the browser. */
export async function backendFetch(path: string, init: BackendRequest = {}) {
  const headers = new Headers(init.headers);
  if (!headers.has("accept")) headers.set("accept", "application/json");
  if (init.token) headers.set("authorization", `Bearer ${init.token}`);

  return fetch(`${API_V1}${path}`, {
    method: init.method ?? "GET",
    headers,
    body: init.body,
    cache: "no-store",
    signal: init.signal,
  });
}

export async function backendErrorCode(response: Response): Promise<string | null> {
  try {
    const payload = (await response.clone().json()) as { error?: { code?: string } };
    return payload.error?.code ?? null;
  } catch {
    return null;
  }
}
