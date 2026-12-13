import { afterEach, describe, expect, it, vi } from "vitest";
import { catalogService } from "@/services/catalog.service";
import { dataResponse, installFetch, sentRequest } from "../helpers";

afterEach(() => vi.unstubAllGlobals());

describe("catalogService", () => {
  it("loads the shared vocabularies", async () => {
    const fetchMock = installFetch([
      dataResponse({
        category: [{ value: "Ladies", label: "Ladies" }],
        brand: [{ value: "H&M", label: "H&M" }],
        priceCategory: [{ value: "FROM_50_TO_100", label: "50–100" }],
        circularUsage: [{ value: "REUSE", label: "Reuse" }],
      }),
    ]);

    const options = await catalogService.getOptions();

    expect(options.category[0].value).toBe("Ladies");
    expect(options.circularUsage[0].label).toBe("Reuse");
    const request = sentRequest(fetchMock);
    expect(request.url).toBe("/api/proxy/catalog/options");
    expect(request.method).toBe("GET");
  });
});