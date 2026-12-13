import type { CreateProductInput, Product } from "@/types/product";

/** Form state for the 16 model inputs; selects keep their raw string values. */
export interface ProductFormValues {
  name: string;
  category: string;
  brand: string;
  type: string;
  size: string;
  season: string;
  material: string;
  colors: string[];
  cut: string[];
  pattern: string;
  trend: string;
  styleHoles: string;
  condition: string;
  stains: string;
  smell: string;
  pilling: string;
  holes: string;
}

export const EMPTY_FORM: ProductFormValues = {
  name: "",
  category: "",
  brand: "",
  type: "",
  size: "",
  season: "",
  material: "",
  colors: [],
  cut: [],
  pattern: "",
  trend: "",
  styleHoles: "",
  condition: "",
  stains: "",
  smell: "",
  pilling: "",
  holes: "",
};

export function formFromProduct(product: Product): ProductFormValues {
  const { attributes, name } = product;
  return {
    name,
    category: attributes.category,
    brand: attributes.brand,
    type: attributes.type,
    size: attributes.size,
    season: attributes.season,
    material: attributes.material,
    colors: [...attributes.colors],
    cut: [...attributes.cut],
    pattern: attributes.pattern,
    trend: attributes.trend,
    styleHoles: attributes.styleHoles ? "Yes" : "No",
    condition: String(attributes.condition),
    stains: attributes.stains,
    smell: attributes.smell,
    pilling: String(attributes.pilling),
    holes: attributes.holes,
  };
}

const BASIC_KEYS: Array<keyof ProductFormValues> = [
  "name",
  "category",
  "brand",
  "type",
  "size",
  "season",
  "material",
  "colors",
];

const CHARACTERISTIC_KEYS: Array<keyof ProductFormValues> = [
  "cut",
  "pattern",
  "trend",
  "styleHoles",
  "condition",
  "stains",
  "smell",
  "pilling",
  "holes",
];

function issuesFor(values: ProductFormValues, keys: Array<keyof ProductFormValues>) {
  const issues: Record<string, string> = {};
  for (const key of keys) {
    const value = values[key];
    const empty = Array.isArray(value) ? value.length === 0 : !value.trim();
    if (empty) issues[key] = "Required.";
  }
  return issues;
}

export function basicIssues(values: ProductFormValues) {
  return issuesFor(values, BASIC_KEYS);
}

export function characteristicIssues(values: ProductFormValues) {
  return issuesFor(values, CHARACTERISTIC_KEYS);
}

export function toProductInput(values: ProductFormValues): CreateProductInput {
  return {
    name: values.name.trim(),
    category: values.category,
    brand: values.brand,
    type: values.type,
    size: values.size,
    season: values.season,
    material: values.material,
    colors: values.colors,
    cut: values.cut,
    pattern: values.pattern,
    trend: values.trend,
    styleHoles: values.styleHoles === "Yes",
    condition: Number(values.condition),
    stains: values.stains,
    smell: values.smell,
    pilling: Number(values.pilling),
    holes: values.holes,
  };
}
