import type { ProductAttributeKey, ProductAttributeLabels, ProductAttributes } from "@/types/product";

/** Display order and names for the 16 model inputs, matching the Review screen. */
export const ATTRIBUTE_FIELDS: Array<{ key: ProductAttributeKey; label: string }> = [
  { key: "cut", label: "Cut" },
  { key: "pattern", label: "Pattern" },
  { key: "trend", label: "Trend" },
  { key: "styleHoles", label: "Style holes" },
  { key: "condition", label: "Condition" },
  { key: "stains", label: "Stains" },
  { key: "smell", label: "Smell" },
  { key: "pilling", label: "Pilling" },
  { key: "holes", label: "Holes" },
  { key: "season", label: "Season" },
  { key: "material", label: "Material" },
  { key: "colors", label: "Colours" },
  { key: "size", label: "Size" },
  { key: "category", label: "Category" },
  { key: "brand", label: "Brand" },
  { key: "type", label: "Type" },
];

function rawValue(attributes: ProductAttributes, key: ProductAttributeKey): string {
  const value = attributes?.[key];
  if (Array.isArray(value)) return value.length > 0 ? value.join(", ") : "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (value === null || value === undefined) return "—";
  const text = String(value).trim();
  return text.length > 0 ? text : "—";
}

/** `attributeLabels` from the API when available, otherwise the raw attributes. */
export function attributeEntries(
  attributes: ProductAttributes,
  labels?: ProductAttributeLabels,
): Array<{ key: ProductAttributeKey; label: string; value: string }> {
  return ATTRIBUTE_FIELDS.map(({ key, label }) => ({
    key,
    label,
    value: labels?.[key] || rawValue(attributes, key),
  }));
}
