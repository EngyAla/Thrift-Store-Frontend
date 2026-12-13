import { afterEach, describe, expect, it, vi } from "vitest";
import { productsService } from "@/services/products.service";
import { emptyResponse, dataResponse, installFetch, rawResponse, sentRequest } from "../helpers";

afterEach(() => vi.unstubAllGlobals());

const product = {
  id: "p1",
  name: "Vintage denim jacket",
  coverImageUrl: "https://res.cloudinary.com/demo/jacket.jpg",
  imageCount: 1,
  attributes: { category: "Ladies", type: "Jacket", condition: 4, colors: ["Black"] },
  seller: { id: "u1", fullName: "Nour Ahmed", displayName: "Nour A." },
  isOwner: true,
  latestEvaluation: null,
  createdAt: "2026-12-07T02:45:28.866Z",
  updatedAt: "2026-12-07T02:45:28.866Z",
};

const page = { data: [product], meta: { page: 1, pageSize: 12, total: 1, totalPages: 1, appliedFilters: {} } };

describe("productsService", () => {
  it("lists the catalog with its filters", async () => {
    const fetchMock = installFetch([rawResponse(page)]);

    const result = await productsService.list({
      q: "denim",
      category: "Ladies",
      type: "Jacket",
      condition: 4,
      sort: "newest",
      page: 1,
      pageSize: 12,
    });

    expect(result.meta.total).toBe(1);
    const request = sentRequest(fetchMock);
    expect(request.url).toBe(
      "/api/proxy/products?q=denim&category=Ladies&type=Jacket&condition=4&sort=newest&page=1&pageSize=12",
    );
    expect(request.method).toBe("GET");
  });

  it("omits the query string when there are no filters", async () => {
    const fetchMock = installFetch([rawResponse(page)]);

    await productsService.list();

    expect(sentRequest(fetchMock).url).toBe("/api/proxy/products");
  });

  it("keeps the top-level pagination envelope instead of unwrapping it", async () => {
    installFetch([rawResponse(page)]);

    const result = await productsService.list({ page: 1, pageSize: 12 });

    expect(Array.isArray(result.data)).toBe(true);
    expect(result.data[0].id).toBe("p1");
    expect(result.meta).toMatchObject({ page: 1, pageSize: 12, total: 1, totalPages: 1 });
  });

  it("rebuilds meta when the backend omits it", async () => {
    installFetch([rawResponse({ data: [product] })]);

    const result = await productsService.list();

    expect(result.data).toHaveLength(1);
    expect(result.meta.total).toBe(1);
    expect(result.meta.page).toBe(1);
    expect(result.meta.totalPages).toBe(1);
  });

  it("tolerates an empty or malformed list body", async () => {
    installFetch([rawResponse({}), rawResponse({ data: null })]);

    const empty = await productsService.list();
    const malformed = await productsService.list();

    expect(empty.data).toEqual([]);
    expect(empty.meta).toMatchObject({ page: 1, total: 0, totalPages: 0 });
    expect(malformed.data).toEqual([]);
  });

  it("fills nullable product fields so the views never crash", async () => {
    installFetch([
      rawResponse({
        data: [
          {
            id: "p2",
            name: null,
            coverImageUrl: null,
            imageCount: undefined,
            attributes: { colors: null, condition: null },
            seller: null,
            isOwner: undefined,
            latestEvaluation: null,
          },
        ],
        meta: { page: 1, pageSize: 12, total: 1, totalPages: 1, appliedFilters: {} },
      }),
    ]);

    const [row] = (await productsService.list()).data;

    expect(row.name).toBe("Untitled piece");
    expect(row.coverImageUrl).toBe("");
    expect(row.attributes).toMatchObject({ condition: 0, pilling: 0, colors: [], cut: [] });
    expect(row.attributes.brand).toBe("—");
    expect(row.seller.displayName).toBe("ReValuate seller");
    expect(row.isOwner).toBe(false);
    expect(row.latestEvaluation).toBeNull();
  });

  it("fetches one product and encodes the id", async () => {
    const fetchMock = installFetch([dataResponse(product)]);

    const result = await productsService.get("p 1/2");

    expect(result.id).toBe("p1");
    expect(sentRequest(fetchMock).url).toBe("/api/proxy/products/p%201%2F2");
  });

  it("fetches the caller's own products", async () => {
    const fetchMock = installFetch([rawResponse(page)]);

    await productsService.listMine({ page: 2, pageSize: 6, q: "jacket" });

    const request = sentRequest(fetchMock);
    expect(request.url).toBe("/api/proxy/users/me/products?page=2&pageSize=6&q=jacket");
  });

  it("creates a product as one multipart request", async () => {
    const fetchMock = installFetch([dataResponse(product, 201)]);
    const image = new File(["binary"], "jacket.jpg", { type: "image/jpeg" });
    const input = {
      name: "Vintage denim jacket",
      category: "Ladies",
      brand: "H&M",
      type: "Jacket",
      size: "M",
      season: "All",
      material: "100% Cotton",
      colors: ["Black"],
      cut: ["Regular"],
      pattern: "No Pattern",
      trend: "Denim",
      styleHoles: false,
      condition: 4,
      stains: "No Stains",
      smell: "No Smell",
      pilling: 3,
      holes: "No Holes",
    };

    const created = await productsService.create(input, [image]);

    expect(created.id).toBe("p1");
    const request = sentRequest(fetchMock);
    expect(request.url).toBe("/api/proxy/products");
    expect(request.method).toBe("POST");
    expect(request.headers["Content-Type"]).toBeUndefined();

    const formData = request.body as FormData;
    expect(JSON.parse(String(formData.get("payload")))).toEqual(input);
    expect((formData.get("images") as File).name).toBe("jacket.jpg");
  });

  it("patches only the edited attributes", async () => {
    const fetchMock = installFetch([dataResponse(product)]);

    await productsService.update("p1", { condition: 5, stains: "Minor" });

    const request = sentRequest(fetchMock);
    expect(request.url).toBe("/api/proxy/products/p1");
    expect(request.method).toBe("PATCH");
    expect(JSON.parse(String(request.body))).toEqual({ condition: 5, stains: "Minor" });
  });

  it("deletes a product and tolerates an empty 204", async () => {
    const fetchMock = installFetch([emptyResponse(204)]);

    await expect(productsService.remove("p1")).resolves.toBeUndefined();

    const request = sentRequest(fetchMock);
    expect(request.url).toBe("/api/proxy/products/p1");
    expect(request.method).toBe("DELETE");
  });
});