import type { ApiErrorDetail, ApiEnvelope, ApiErrorPayload, Paginated } from "@/types/api";

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: ApiErrorDetail[];
  readonly requestId?: string;

  constructor(message: string, options: { status: number; code: string; details?: ApiErrorDetail[]; requestId?: string }) {
    super(message);
    this.name = "ApiError";
    this.status = options.status;
    this.code = options.code;
    this.details = options.details;
    this.requestId = options.requestId;
  }

  /** Errors keyed by the request field they belong to, for inline form messages. */
  get fieldErrors(): Record<string, string> {
    const errors: Record<string, string> = {};
    for (const detail of this.details ?? []) {
      if (detail.field) errors[detail.field] = detail.message;
    }
    return errors;
  }
}

export type QueryValue = string | number | boolean | null | undefined | Array<string | number>;

export interface RequestOptions {
  query?: Record<string, QueryValue>;
  signal?: AbortSignal;
}

interface BodyOptions extends RequestOptions {
  body?: unknown;
  formData?: FormData;
}

type HttpMethod = "GET" | "POST" | "PATCH" | "DELETE";

const PROXY_PREFIX = "/api/proxy";
const SESSION_PREFIX = "/api/session";

export const SESSION_EXPIRED_EVENT = "revaluate:session-expired";

export function buildQuery(query?: Record<string, QueryValue>): string {
  if (!query) return "";

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === "") continue;
    if (Array.isArray(value)) {
      if (value.length === 0) continue;
      params.set(key, value.join(","));
    } else {
      params.set(key, String(value));
    }
  }

  const serialised = params.toString();
  return serialised ? `?${serialised}` : "";
}

async function parseError(response: Response): Promise<ApiError> {
  const fallback = `Request failed with status ${response.status}.`;

  try {
    const payload = (await response.json()) as Partial<ApiErrorPayload>;
    if (payload.error) {
      return new ApiError(payload.error.message || fallback, {
        status: response.status,
        code: payload.error.code || "UNKNOWN_ERROR",
        details: payload.error.details,
        requestId: payload.error.requestId,
      });
    }
  } catch {
    // Non-JSON body (proxy or network layer), fall through to the generic error.
  }

  return new ApiError(fallback, { status: response.status, code: "UNKNOWN_ERROR" });
}

async function send<T>(url: string, method: HttpMethod, options: BodyOptions = {}): Promise<T> {
  const { body, formData, signal } = options;
  const headers: Record<string, string> = { Accept: "application/json" };
  let payload: BodyInit | undefined;

  if (formData) {
    payload = formData;
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  const response = await fetch(url, {
    method,
    headers,
    body: payload,
    credentials: "same-origin",
    cache: "no-store",
    signal,
  });

  if (!response.ok) {
    const error = await parseError(response);
    if (error.status === 401 && error.code === "UNAUTHENTICATED" && typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent(SESSION_EXPIRED_EVENT));
    }
    throw error;
  }

  if (response.status === 204) return undefined as T;

  const text = await response.text();
  if (!text) return undefined as T;

  return JSON.parse(text) as T;
}

/** Single resources answer `{ data }`; paginated endpoints answer `{ data, meta }`. */
async function request<T>(url: string, method: HttpMethod, options: BodyOptions = {}): Promise<T> {
  const body = await send<unknown>(url, method, options);
  const envelope = body as Partial<ApiEnvelope<T>> | null;
  if (envelope && typeof envelope === "object" && "data" in envelope) {
    return envelope.data as T;
  }
  return body as T;
}

const FALLBACK_PAGE_SIZE = 12;

/** Keeps the list envelope intact and fills in meta when the backend omits it. */
function normalisePage<T, F extends Record<string, unknown>>(body: unknown): Paginated<T, F> {
  const record = (body && typeof body === "object" ? body : {}) as { data?: unknown; meta?: Record<string, unknown> };
  const data = Array.isArray(record.data) ? (record.data as T[]) : [];
  const meta = record.meta ?? {};

  const total = typeof meta.total === "number" ? meta.total : data.length;
  const pageSize =
    typeof meta.pageSize === "number" && meta.pageSize > 0 ? meta.pageSize : data.length || FALLBACK_PAGE_SIZE;
  const page = typeof meta.page === "number" && meta.page > 0 ? meta.page : 1;
  const totalPages =
    typeof meta.totalPages === "number" ? meta.totalPages : data.length > 0 ? Math.ceil(total / pageSize) : 0;

  return {
    data,
    meta: { page, pageSize, total, totalPages, appliedFilters: (meta.appliedFilters ?? {}) as F },
  };
}

function proxy(path: string, options?: RequestOptions) {
  return `${PROXY_PREFIX}${path}${buildQuery(options?.query)}`;
}

/** Browser-facing API surface. Every call is relayed by `/api/proxy`. */
export const apiClient = {
  get: <T>(path: string, options?: RequestOptions) =>
    request<T>(proxy(path, options), "GET", options),

  /** Paginated endpoints keep their top-level `{ data, meta }` shape. */
  getList: <T, F extends Record<string, unknown> = Record<string, unknown>>(
    path: string,
    options?: RequestOptions,
  ) => send<unknown>(proxy(path, options), "GET", options).then((body) => normalisePage<T, F>(body)),

  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(proxy(path, options), "POST", { ...options, body }),

  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(proxy(path, options), "PATCH", { ...options, body }),

  delete: <T>(path: string, options?: RequestOptions) =>
    request<T>(proxy(path, options), "DELETE", options),

  upload: <T>(path: string, formData: FormData, options?: RequestOptions) =>
    request<T>(proxy(path, options), "POST", { ...options, formData }),
};

/** Session endpoints live in route handlers because they own the auth cookies. */
export const sessionClient = {
  get: <T>(path: string) => request<T>(`${SESSION_PREFIX}${path}`, "GET"),

  post: <T>(path: string, body?: unknown) =>
    request<T>(`${SESSION_PREFIX}${path}`, "POST", { body }),
};
