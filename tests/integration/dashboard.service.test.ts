import { afterEach, describe, expect, it, vi } from "vitest";
import { dashboardService } from "@/services/dashboard.service";
import { dataResponse, installFetch, sentRequest } from "../helpers";

afterEach(() => vi.unstubAllGlobals());

describe("dashboardService", () => {
  it("loads the dashboard summary", async () => {
    const fetchMock = installFetch([
      dataResponse({
        totals: {
          products: 4,
          evaluatedProducts: 3,
          usagePredictions: 2,
          exportPredictions: 1,
          recyclePredictions: 0,
        },
        priceBreakdown: [{ priceCategory: "LOW", label: "Under 50", count: 3 }],
        usageBreakdown: [{ usage: "REUSE", label: "Reuse", count: 2 }],
        recentProducts: [{ id: "p1", name: "Jacket", createdAt: "2026-12-07T02:45:28.866Z" }],
        recentEvaluations: [
          {
            id: "e1",
            productName: "Jacket",
            usage: "REUSE",
            usageLabel: "Reuse",
            evaluatedAt: "2026-12-07T10:00:00.000Z",
          },
        ],
      }),
    ]);

    const summary = await dashboardService.summary();

    expect(summary.totals.products).toBe(4);
    expect(summary.recentProducts[0].name).toBe("Jacket");
    const request = sentRequest(fetchMock);
    expect(request.url).toBe("/api/proxy/dashboard/summary");
    expect(request.method).toBe("GET");
  });

  it("defaults every bucket so a fresh account still renders", async () => {
    installFetch([dataResponse({})]);

    const summary = await dashboardService.summary();

    expect(summary.totals).toEqual({
      products: 0,
      evaluatedProducts: 0,
      usagePredictions: 0,
      exportPredictions: 0,
      recyclePredictions: 0,
    });
    expect(summary.usageBreakdown).toEqual([]);
    expect(summary.priceBreakdown).toEqual([]);
    expect(summary.recentProducts).toEqual([]);
    expect(summary.recentEvaluations).toEqual([]);
  });
});