export interface DashboardTotals {
  products: number;
  evaluatedProducts: number;
  usagePredictions: number;
  exportPredictions: number;
  recyclePredictions: number;
}

export interface UsageBreakdownRow {
  usage: string;
  label: string;
  count: number;
}

export interface PriceBreakdownRow {
  priceCategory: string;
  label: string;
  count: number;
}

export interface RecentProduct {
  id: string;
  name: string;
  createdAt: string;
}

export interface RecentEvaluation {
  id: string;
  productName: string;
  usage: string;
  usageLabel: string;
  evaluatedAt: string;
}

export interface DashboardSummary {
  totals: DashboardTotals;
  usageBreakdown: UsageBreakdownRow[];
  priceBreakdown: PriceBreakdownRow[];
  recentProducts: RecentProduct[];
  recentEvaluations: RecentEvaluation[];
}
