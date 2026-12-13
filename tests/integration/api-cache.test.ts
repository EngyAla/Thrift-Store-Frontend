import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { invalidateApiCache, loadShared, readCache } from "@/lib/api-cache";

beforeEach(() => {
  invalidateApiCache();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("api-cache", () => {
  it("stores a loaded page and reports it fresh inside the TTL", async () => {
    await loadShared("catalog-options", async () => ({ total: 3 }));

    expect(readCache("catalog-options")).toEqual({ data: { total: 3 }, fresh: true });
  });

  it("marks an entry stale once the TTL has passed", async () => {
    vi.useFakeTimers();
    await loadShared("products-page-1", async () => ["piece"]);

    vi.advanceTimersByTime(60_000);

    expect(readCache("products-page-1")).toEqual({ data: ["piece"], fresh: false });
  });

  it("collapses concurrent loads for the same key into one request", async () => {
    const loader = vi.fn(async () => "payload");

    const [first, second] = await Promise.all([
      loadShared("mine-1", loader),
      loadShared("mine-1", loader),
    ]);

    expect(first).toBe("payload");
    expect(second).toBe("payload");
    expect(loader).toHaveBeenCalledTimes(1);
  });

  it("does not cache one-shot loads such as model runs", async () => {
    await loadShared("product-1-both", async () => "run", false);

    expect(readCache("product-1-both")).toBeNull();
  });

  it("drops only keys matching the prefix", async () => {
    await loadShared("mine-1", async () => 1);
    await loadShared("mine-2", async () => 2);
    await loadShared("catalog-options", async () => 3);

    invalidateApiCache("mine-");

    expect(readCache("mine-1")).toBeNull();
    expect(readCache("mine-2")).toBeNull();
    expect(readCache("catalog-options")?.data).toBe(3);
  });

  it("clears every key when no prefix is given", async () => {
    await loadShared("mine-1", async () => 1);
    await loadShared("catalog-options", async () => 3);

    invalidateApiCache();

    expect(readCache("mine-1")).toBeNull();
    expect(readCache("catalog-options")).toBeNull();
  });

  it("allows a retry after a failed load", async () => {
    await expect(
      loadShared("mine-1", async () => {
        throw new Error("boom");
      }),
    ).rejects.toThrow("boom");

    await expect(loadShared("mine-1", async () => "ok")).resolves.toBe("ok");
  });
});
