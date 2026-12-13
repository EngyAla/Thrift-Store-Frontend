import { apiClient } from "./api-client";
import { normaliseDashboard } from "./normalize";
import type { DashboardSummary } from "@/types/dashboard";

export const dashboardService = {
  summary: async () => normaliseDashboard(await apiClient.get<DashboardSummary>("/dashboard/summary")),
};
