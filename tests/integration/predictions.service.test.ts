import { afterEach, describe, expect, it, vi } from "vitest";
import { predictionsService } from "@/services/predictions.service";
import { dataResponse, installFetch, sentRequest } from "../helpers";

afterEach(() => vi.unstubAllGlobals());

const priceResult = {
  priceCategory: "FROM_50_TO_100",
  priceCategoryLabel: "50–100",
  probabilities: [{ value: "FROM_50_TO_100", label: "50–100", probability: 0.72 }],
};

const usageResult = {
  usageOutcome: "REUSE",
  usageOutcomeLabel: "Reuse",
  probabilities: [{ value: "REUSE", label: "Reuse", probability: 0.81 }],
};

describe("predictionsService", () => {
  it("runs the price model with an empty POST", async () => {
    const fetchMock = installFetch([
      dataResponse({ productId: "p1", generatedAt: "2026-12-07T10:00:00.000Z", attributes: {}, price: priceResult }),
    ]);

    const result = await predictionsService.price("p1");

    expect(result.price.priceCategory).toBe("FROM_50_TO_100");
    const request = sentRequest(fetchMock);
    expect(request.url).toBe("/api/proxy/products/p1/predictions/price");
    expect(request.method).toBe("POST");
    expect(request.body).toBeUndefined();
  });

  it("runs the usage model with an empty POST", async () => {
    const fetchMock = installFetch([
      dataResponse({ productId: "p1", generatedAt: "2026-12-07T10:00:00.000Z", attributes: {}, usage: usageResult }),
    ]);

    const result = await predictionsService.usage("p1");

    expect(result.usage.usageOutcome).toBe("REUSE");
    expect(sentRequest(fetchMock).url).toBe("/api/proxy/products/p1/predictions/usage");
  });

  it("runs both models in one request", async () => {
    const fetchMock = installFetch([
      dataResponse({ productId: "p1", generatedAt: "2026-12-07T10:00:00.000Z", attributes: {}, price: priceResult, usage: usageResult }),
    ]);

    const result = await predictionsService.both("p1");

    expect(result.price.priceCategoryLabel).toBe("50–100");
    expect(result.usage.usageOutcomeLabel).toBe("Reuse");
    const request = sentRequest(fetchMock);
    expect(request.url).toBe("/api/proxy/products/p1/predictions");
    expect(request.method).toBe("POST");
  });

  it("saves the evaluation through the product route", async () => {
    const fetchMock = installFetch([
      dataResponse({
        id: "e1",
        product: { id: "p1", name: "Jacket", thumbnailUrl: "https://res.cloudinary.com/demo/jacket.jpg" },
        priceCategory: "FROM_50_TO_100",
        priceCategoryLabel: "50–100",
        usageOutcome: "REUSE",
        usageOutcomeLabel: "Reuse",
        evaluatedAt: "2026-12-07T10:00:00.000Z",
        isStale: false,
      }),
    ]);

    const evaluation = await predictionsService.saveEvaluation("p1");

    expect(evaluation.id).toBe("e1");
    const request = sentRequest(fetchMock);
    expect(request.url).toBe("/api/proxy/products/p1/evaluations");
    expect(request.method).toBe("POST");
  });

  it("encodes the product id on every route", async () => {
    const fetchMock = installFetch([dataResponse({}), dataResponse({}), dataResponse({}), dataResponse({})]);

    await predictionsService.price("p 1");
    await predictionsService.usage("p 1");
    await predictionsService.both("p 1");
    await predictionsService.saveEvaluation("p 1");

    expect(fetchMock.mock.calls.map(([input]) => String(input))).toEqual([
      "/api/proxy/products/p%201/predictions/price",
      "/api/proxy/products/p%201/predictions/usage",
      "/api/proxy/products/p%201/predictions",
      "/api/proxy/products/p%201/evaluations",
    ]);
  });
});