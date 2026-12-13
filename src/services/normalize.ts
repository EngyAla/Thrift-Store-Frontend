import type { DashboardSummary, PriceBreakdownRow, RecentEvaluation, RecentProduct, UsageBreakdownRow } from "@/types/dashboard";
import type { Evaluation, EvaluationProductRef } from "@/types/evaluation";
import type { Product, ProductAttributes, ProductSeller } from "@/types/product";

const MISSING = "—";

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object";
}

export function asText(value: unknown, fallback = MISSING): string {
  return typeof value === "string" && value.trim() ? value : fallback;
}

function asNumber(value: unknown): number {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function asStringList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string" && item.trim().length > 0) : [];
}

export const EMPTY_ATTRIBUTES: ProductAttributes = {
  cut: [],
  stains: MISSING,
  smell: MISSING,
  season: MISSING,
  condition: 0,
  pattern: MISSING,
  material: MISSING,
  pilling: 0,
  size: MISSING,
  holes: MISSING,
  colors: [],
  trend: MISSING,
  category: MISSING,
  brand: MISSING,
  type: MISSING,
  styleHoles: false,
};

/** Fills every one of the 16 model inputs so views can render partial or legacy rows. */
export function normaliseAttributes(input: unknown): ProductAttributes {
  const raw = isRecord(input) ? input : {};
  return {
    cut: asStringList(raw.cut),
    stains: asText(raw.stains),
    smell: asText(raw.smell),
    season: asText(raw.season),
    condition: asNumber(raw.condition),
    pattern: asText(raw.pattern),
    material: asText(raw.material),
    pilling: asNumber(raw.pilling),
    size: asText(raw.size),
    holes: asText(raw.holes),
    colors: asStringList(raw.colors),
    trend: asText(raw.trend),
    category: asText(raw.category),
    brand: asText(raw.brand),
    type: asText(raw.type),
    styleHoles: Boolean(raw.styleHoles),
  };
}

export function normaliseProduct(input: Product): Product {
  const raw = (input ?? {}) as Partial<Product>;
  const seller = (raw.seller ?? {}) as Partial<ProductSeller>;
  const latest = isRecord(raw.latestEvaluation) ? (raw.latestEvaluation as Partial<NonNullable<Product["latestEvaluation"]>>) : null;

  return {
    id: asText(raw.id, ""),
    name: asText(raw.name, "Untitled piece"),
    coverImageUrl: typeof raw.coverImageUrl === "string" ? raw.coverImageUrl : "",
    imageCount: raw.imageCount === undefined ? (Array.isArray(raw.images) ? raw.images.length : 0) : asNumber(raw.imageCount),
    attributes: normaliseAttributes(raw.attributes),
    seller: {
      id: asText(seller.id, ""),
      fullName: asText(seller.fullName, "ReValuate seller"),
      displayName: asText(seller.displayName, asText(seller.fullName, "ReValuate seller")),
      profileImageUrl: typeof seller.profileImageUrl === "string" ? seller.profileImageUrl : null,
      city: typeof seller.city === "string" && seller.city.trim() ? seller.city : null,
    },
    isOwner: Boolean(raw.isOwner),
    latestEvaluation: latest
      ? {
          priceCategory: asText(latest.priceCategory, ""),
          priceCategoryLabel: asText(latest.priceCategoryLabel, "Pending"),
          usageOutcome: asText(latest.usageOutcome, ""),
          usageOutcomeLabel: asText(latest.usageOutcomeLabel, "Pending"),
          evaluatedAt: asText(latest.evaluatedAt, ""),
          isStale: Boolean(latest.isStale),
        }
      : null,
    createdAt: asText(raw.createdAt, ""),
    updatedAt: asText(raw.updatedAt, ""),
    attributeLabels: raw.attributeLabels,
    images: Array.isArray(raw.images)
      ? raw.images
          .filter(isRecord)
          .map((image, index) => ({
            id: asText(image.id, `${asText(raw.id, "image")}-${index}`),
            url: typeof image.url === "string" ? image.url : "",
            sortOrder: index,
          }))
      : undefined,
  };
}

export function normaliseEvaluation(input: Evaluation): Evaluation {
  const raw = (input ?? {}) as Partial<Evaluation>;
  const product = (raw.product ?? {}) as Partial<EvaluationProductRef>;

  return {
    id: asText(raw.id, ""),
    product: {
      id: asText(product.id, ""),
      name: asText(product.name, "Untitled piece"),
      thumbnailUrl: typeof product.thumbnailUrl === "string" ? product.thumbnailUrl : "",
    },
    priceCategory: asText(raw.priceCategory, ""),
    priceCategoryLabel: asText(raw.priceCategoryLabel, "Pending"),
    usageOutcome: asText(raw.usageOutcome, ""),
    usageOutcomeLabel: asText(raw.usageOutcomeLabel, "Pending"),
    evaluatedAt: asText(raw.evaluatedAt, ""),
    isStale: Boolean(raw.isStale),
    attributeSnapshot: raw.attributeSnapshot ? normaliseAttributes(raw.attributeSnapshot) : undefined,
    attributeLabels: raw.attributeLabels,
  };
}

function asRows<T>(value: unknown, shape: (row: Record<string, unknown>) => T): T[] {
  return Array.isArray(value) ? value.filter(isRecord).map(shape) : [];
}

function asCount(value: unknown): number {
  return Math.max(0, asNumber(value));
}

/** `GET /dashboard/summary` is a single resource; every bucket may be missing on a fresh account. */
export function normaliseDashboard(input: unknown): DashboardSummary {
  const raw = (isRecord(input) ? input : {}) as Partial<DashboardSummary>;
  const totals = (isRecord(raw.totals) ? raw.totals : {}) as Partial<DashboardSummary["totals"]>;

  return {
    totals: {
      products: asCount(totals.products),
      evaluatedProducts: asCount(totals.evaluatedProducts),
      usagePredictions: asCount(totals.usagePredictions),
      exportPredictions: asCount(totals.exportPredictions),
      recyclePredictions: asCount(totals.recyclePredictions),
    },
    usageBreakdown: asRows<UsageBreakdownRow>(raw.usageBreakdown, (row) => ({
      usage: asText(row.usage, ""),
      label: asText(row.label, "Unknown"),
      count: asCount(row.count),
    })),
    priceBreakdown: asRows<PriceBreakdownRow>(raw.priceBreakdown, (row) => ({
      priceCategory: asText(row.priceCategory, ""),
      label: asText(row.label, "Unknown"),
      count: asCount(row.count),
    })),
    recentProducts: asRows<RecentProduct>(raw.recentProducts, (row) => ({
      id: asText(row.id, ""),
      name: asText(row.name, "Untitled piece"),
      createdAt: asText(row.createdAt, ""),
    })),
    recentEvaluations: asRows<RecentEvaluation>(raw.recentEvaluations, (row) => ({
      id: asText(row.id, ""),
      productName: asText(row.productName, "Untitled piece"),
      usage: asText(row.usage, ""),
      usageLabel: asText(row.usageLabel, "Pending"),
      evaluatedAt: asText(row.evaluatedAt, ""),
    })),
  };
}