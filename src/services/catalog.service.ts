import { apiClient } from "./api-client";
import type { CatalogOptions } from "@/types/catalog";

export const catalogService = {
  getOptions: () => apiClient.get<CatalogOptions>("/catalog/options"),
};
