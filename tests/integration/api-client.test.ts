import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, apiClient, buildQuery } from "@/services/api-client";
import { dataResponse, emptyResponse, errorResponse, installFetch, rawResponse, sentRequest } from "../helpers";

afterEach(() => vi.unstubAllGlobals());

describe("buildQuery", () => {
  it("joins arrays with commas and skips empty values", () => {
    expect(
      buildQuery({
        category: ["Ladies", "Men"],
        q: "denim",
        page: 1,
        brand: undefined,
        size: null,
        sort: "",
        used: false,
      }),
    ).toBe("?category=Ladies%2CMen&q=denim&page=1&used=false");
  });

  it("returns an empty string when nothing survives the filter", () => {
    expect(buildQuery({ a: undefined, b: null, c: "" })).toBe("");
    expect(buildQuery({ list: [] })).toBe("");
    expect(buildQuery()).toBe("");
  });
});

describe("apiClient transport", () => {
  it("unwraps the data envelope of a GET through the proxy", async () => {
    const fetchMock = installFetch([dataResponse({ id: "p1", name: "Jacket" })]);

    const product = await apiClient.get<{ id: string; name: string }>("/products/p1");

    expect(product).toEqual({ id: "p1", name: "Jacket" });
    const request = sentRequest(fetchMock);
    expect(request.url).toBe("/api/proxy/products/p1");
    expect(request.method).toBe("GET");
    expect(request.headers.Accept).toBe("application/json");
    expect(request.body).toBeUndefined();
  });

  it("keeps the data and meta of a paginated GET", async () => {
    installFetch([
      rawResponse({
        data: [{ id: "p1" }],
        meta: { page: 2, pageSize: 5, total: 6, totalPages: 2, appliedFilters: { q: "denim" } },
      }),
    ]);

    const page = await apiClient.getList<{ id: string }>("/products", { query: { page: 2 } });

    expect(page.data[0].id).toBe("p1");
    expect(page.meta).toEqual({ page: 2, pageSize: 5, total: 6, totalPages: 2, appliedFilters: { q: "denim" } });
  });

  it("rebuilds pagination meta when the backend omits it", async () => {
    installFetch([rawResponse({ data: [] })]);

    const page = await apiClient.getList("/products");

    expect(page.meta).toMatchObject({ page: 1, total: 0, totalPages: 0, appliedFilters: {} });
  });

  it("sends JSON bodies with the matching content type", async () => {
    const fetchMock = installFetch([dataResponse({ id: "p1" }, 201)]);

    await apiClient.post("/products", { name: "Jacket" });

    const request = sentRequest(fetchMock);
    expect(request.method).toBe("POST");
    expect(request.headers["Content-Type"]).toBe("application/json");
    expect(request.body).toBe(JSON.stringify({ name: "Jacket" }));
  });

  it("serialises query options onto the proxied URL", async () => {
    const fetchMock = installFetch([dataResponse([])]);

    await apiClient.patch("/products/p1", { city: "Cairo" }, { query: { page: 2 } });

    const request = sentRequest(fetchMock);
    expect(request.url).toBe("/api/proxy/products/p1?page=2");
    expect(request.method).toBe("PATCH");
  });

  it("leaves the content type unset for multipart uploads", async () => {
    const fetchMock = installFetch([dataResponse({ ok: true }, 201)]);
    const formData = new FormData();
    formData.append("payload", "{}");

    await apiClient.upload("/products", formData);

    const request = sentRequest(fetchMock);
    expect(request.headers["Content-Type"]).toBeUndefined();
    expect(request.method).toBe("POST");
    expect(request.body).toBeInstanceOf(FormData);
  });

  it("resolves DELETE 204 responses to undefined", async () => {
    installFetch([emptyResponse(204)]);

    await expect(apiClient.delete("/products/p1")).resolves.toBeUndefined();
  });

  it("treats an empty 200 body as no data", async () => {
    installFetch([new Response("", { status: 200 })]);

    await expect(apiClient.get("/auth/reset-password")).resolves.toBeUndefined();
  });
});

describe("apiClient error handling", () => {
  it("throws a typed ApiError with field errors", async () => {
    installFetch([
      errorResponse(422, {
        code: "VALIDATION_FAILED",
        message: "The request body is invalid.",
        details: [{ field: "email", message: "Enter a valid email." }],
        requestId: "req-42",
      }),
    ]);

    const failure = await apiClient.post("/auth/login", {}).catch((error: unknown) => error);

    expect(failure).toBeInstanceOf(ApiError);
    const error = failure as ApiError;
    expect(error.status).toBe(422);
    expect(error.code).toBe("VALIDATION_FAILED");
    expect(error.message).toBe("The request body is invalid.");
    expect(error.requestId).toBe("req-42");
    expect(error.fieldErrors).toEqual({ email: "Enter a valid email." });
  });

  it("falls back to a generic message when the error body is not JSON", async () => {
    installFetch([new Response("<html>Bad gateway</html>", { status: 502 })]);

    const failure = await apiClient.get("/products").catch((error: unknown) => error);

    expect(failure).toBeInstanceOf(ApiError);
    expect((failure as ApiError).status).toBe(502);
    expect((failure as ApiError).code).toBe("UNKNOWN_ERROR");
    expect((failure as ApiError).message).toBe("Request failed with status 502.");
  });

  it("propagates network failures untouched", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new TypeError("Failed to fetch");
      }),
    );

    await expect(apiClient.get("/products")).rejects.toThrow(TypeError);
  });
});