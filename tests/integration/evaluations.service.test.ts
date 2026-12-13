import { afterEach, describe, expect, it, vi } from "vitest";
import { evaluationsService } from "@/services/evaluations.service";
import { dataResponse, installFetch, rawResponse, sentRequest } from "../helpers";

afterEach(() => vi.unstubAllGlobals());

const evaluation = {
  id: "e1",
  product: { id: "p1", name: "Jacket", thumbnailUrl: "https://res.cloudinary.com/demo/jacket.jpg" },
  priceCategory: "FROM_50_TO_100",
  priceCategoryLabel: "50–100",
  usageOutcome: "REUSE",
  usageOutcomeLabel: "Reuse",
  evaluatedAt: "2026-12-07T10:00:00.000Z",
  isStale: false,
  attributeSnapshot: { category: "Ladies", condition: 4 },
};

const page = { data: [evaluation], meta: { page: 1, pageSize: 10, total: 1, totalPages: 1, appliedFilters: {} } };

describe("evaluationsService", () => {
  it("lists the history without a query string by default", async () => {
    const fetchMock = installFetch([rawResponse(page)]);

    const result = await evaluationsService.list();

    expect(result.data[0].id).toBe("e1");
    expect(result.meta.total).toBe(1);
    expect(sentRequest(fetchMock).url).toBe("/api/proxy/evaluations");
  });

  it("serialises search, facets, sort and paging", async () => {
    const fetchMock = installFetch([rawResponse(page)]);

    await evaluationsService.list({
      q: "jacket",
      priceCategory: ["FROM_50_TO_100", "FROM_100_TO_200"],
      usage: ["REUSE"],
      sort: "evaluated_desc",
      page: 2,
      pageSize: 10,
    });

    expect(sentRequest(fetchMock).url).toBe(
      "/api/proxy/evaluations?q=jacket&priceCategory=FROM_50_TO_100%2CFROM_100_TO_200&usage=REUSE&sort=evaluated_desc&page=2&pageSize=10",
    );
  });

  it("drops empty filters instead of sending blank params", async () => {
    const fetchMock = installFetch([rawResponse(page)]);

    await evaluationsService.list({ q: "", priceCategory: [], usage: ["EXPORT"] });

    expect(sentRequest(fetchMock).url).toBe("/api/proxy/evaluations?usage=EXPORT");
  });

  it("tolerates the empty history envelope the backend returns", async () => {
    installFetch([
      rawResponse({
        data: [],
        meta: { page: 1, pageSize: 10, total: 0, totalPages: 0, appliedFilters: { q: null, priceCategory: [], usage: [] } },
      }),
    ]);

    const result = await evaluationsService.list();

    expect(result.data).toEqual([]);
    expect(result.meta.total).toBe(0);
    expect(result.meta.totalPages).toBe(0);
  });

  it("fills missing evaluation fields", async () => {
    installFetch([rawResponse({ data: [{ id: "e2", product: null, evaluatedAt: null }] })]);

    const [row] = (await evaluationsService.list()).data;

    expect(row.product.name).toBe("Untitled piece");
    expect(row.product.thumbnailUrl).toBe("");
    expect(row.priceCategoryLabel).toBe("Pending");
    expect(row.usageOutcomeLabel).toBe("Pending");
    expect(row.evaluatedAt).toBe("");
    expect(row.isStale).toBe(false);
  });

  it("fetches a single stored evaluation", async () => {
    const fetchMock = installFetch([dataResponse(evaluation)]);

    const result = await evaluationsService.get("e 1");

    expect(result.product.name).toBe("Jacket");
    expect(sentRequest(fetchMock).url).toBe("/api/proxy/evaluations/e%201");
  });
});