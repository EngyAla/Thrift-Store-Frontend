import { apiClient } from "./api-client";
import { normaliseProduct } from "./normalize";
import type {
  CreateProductInput,
  MyProductFilters,
  Product,
  ProductFilters,
  ProductList,
  UpdateProductInput,
} from "@/types/product";

/** List responses keep `{ data, meta }`; each row runs through the defensive normaliser. */
async function listProducts(path: string, filters: ProductFilters | MyProductFilters): Promise<ProductList> {
  const page = await apiClient.getList<Product, Record<string, unknown>>(path, { query: { ...filters } });
  return { ...page, data: page.data.map(normaliseProduct) };
}

export const productsService = {
  list: (filters: ProductFilters = {}) => listProducts("/products", filters),

  get: async (id: string) => normaliseProduct(await apiClient.get<Product>(`/products/${encodeURIComponent(id)}`)),

  listMine: (filters: MyProductFilters = {}) => listProducts("/users/me/products", filters),

  /** One multipart request: the JSON `payload` part plus 1-6 image files. */
  create: async (input: CreateProductInput, images: File[]) => {
    const formData = new FormData();
    formData.append("payload", JSON.stringify(input));
    images.forEach((image) => formData.append("images", image));
    return normaliseProduct(await apiClient.upload<Product>("/products", formData));
  },

  update: async (id: string, input: UpdateProductInput) =>
    normaliseProduct(await apiClient.patch<Product>(`/products/${encodeURIComponent(id)}`, input)),

  remove: (id: string) => apiClient.delete<void>(`/products/${encodeURIComponent(id)}`),
};
