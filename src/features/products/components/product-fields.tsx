"use client";

import { cn } from "@/lib/utils";
import { Input, Select } from "@/components/ui/field";
import type { Option } from "@/types/api";
import type { CatalogOptions } from "@/types/catalog";
import type { ProductFormValues } from "../form";

export interface FieldProps {
  values: ProductFormValues;
  options: CatalogOptions;
  errors: Record<string, string>;
  onChange: <K extends keyof ProductFormValues>(key: K, value: ProductFormValues[K]) => void;
}

function toSelectOptions(options: Option[]) {
  return options.map((option) => ({ value: option.value, label: option.label }));
}

function MultiChips({
  label,
  options,
  values,
  onToggle,
  error,
}: {
  label: string;
  options: Option[];
  values: string[];
  onToggle: (value: string) => void;
  error?: string;
}) {
  return (
    <div>
      <div className={cn("rounded-lg border bg-white px-4 py-3", error ? "border-rust" : "border-line-strong/70")}>
        <p className="text-[11px] font-medium text-muted">{label}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {options.map((option) => {
            const selected = values.includes(option.value);
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => onToggle(option.value)}
                aria-pressed={selected}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs transition-colors",
                  selected
                    ? "border-forest bg-forest text-white"
                    : "border-line-strong text-ink hover:border-forest",
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>
      {error ? <p className="mt-1.5 text-xs text-rust">{error}</p> : null}
    </div>
  );
}

export function BasicFields({ values, options, errors, onChange }: FieldProps) {
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          variant="stacked"
          label="Product name"
          placeholder="Enter product name"
          value={values.name}
          onChange={(event) => onChange("name", event.target.value)}
          error={errors.name}
        />
        <Select
          variant="stacked"
          label="Category"
          placeholder="Ladies, Men, Children or Unisex"
          value={values.category}
          onChange={(event) => onChange("category", event.target.value)}
          options={toSelectOptions(options.category)}
          error={errors.category}
        />
        <Select
          variant="stacked"
          label="Brand"
          placeholder="Select brand"
          value={values.brand}
          onChange={(event) => onChange("brand", event.target.value)}
          options={toSelectOptions(options.brand)}
          error={errors.brand}
        />
        <Select
          variant="stacked"
          label="Type"
          placeholder="Select type"
          value={values.type}
          onChange={(event) => onChange("type", event.target.value)}
          options={toSelectOptions(options.type)}
          error={errors.type}
        />
        <Select
          variant="stacked"
          label="Size"
          placeholder="KIDS to 3XL+, or ONESIZE"
          value={values.size}
          onChange={(event) => onChange("size", event.target.value)}
          options={toSelectOptions(options.size)}
          error={errors.size}
        />
        <Select
          variant="stacked"
          label="Season"
          placeholder="All, Summer, Spring, Autumn or Winter"
          value={values.season}
          onChange={(event) => onChange("season", event.target.value)}
          options={toSelectOptions(options.season)}
          error={errors.season}
        />
        <Select
          variant="stacked"
          label="Material"
          placeholder="Select material"
          value={values.material}
          onChange={(event) => onChange("material", event.target.value)}
          options={toSelectOptions(options.material)}
          error={errors.material}
        />
        <MultiChips
          label="Colours"
          options={options.colors}
          values={values.colors}
          onToggle={(value) =>
            onChange("colors", values.colors.includes(value) ? values.colors.filter((item) => item !== value) : [...values.colors, value])
          }
          error={errors.colors}
        />
      </div>
    </div>
  );
}

export function StyleFields({ values, options, errors, onChange }: FieldProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <MultiChips
        label="Cut"
        options={options.cut}
        values={values.cut}
        onToggle={(value) =>
          onChange("cut", values.cut.includes(value) ? values.cut.filter((item) => item !== value) : [...values.cut, value])
        }
        error={errors.cut}
      />
      <Select
        variant="stacked"
        label="Pattern"
        placeholder="Select pattern"
        value={values.pattern}
        onChange={(event) => onChange("pattern", event.target.value)}
        options={toSelectOptions(options.pattern)}
        error={errors.pattern}
      />
      <Select
        variant="stacked"
        label="Trend"
        placeholder="No Trend, Denim, Sports, 70S, 80S, 90S, Leather"
        value={values.trend}
        onChange={(event) => onChange("trend", event.target.value)}
        options={toSelectOptions(options.trend)}
        error={errors.trend}
      />
      <Select
        variant="stacked"
        label="Style holes"
        placeholder="Yes or No"
        value={values.styleHoles}
        onChange={(event) => onChange("styleHoles", event.target.value)}
        options={[
          { value: "Yes", label: "Yes" },
          { value: "No", label: "No" },
        ]}
        error={errors.styleHoles}
      />
    </div>
  );
}

export function ConditionFields({ values, options, errors, onChange }: FieldProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Select
        variant="stacked"
        label="Condition"
        placeholder="Rating 1 to 5"
        value={values.condition}
        onChange={(event) => onChange("condition", event.target.value)}
        options={toSelectOptions(options.condition)}
        error={errors.condition}
      />
      <Select
        variant="stacked"
        label="Stains"
        placeholder="No Stains, Minor or Major"
        value={values.stains}
        onChange={(event) => onChange("stains", event.target.value)}
        options={toSelectOptions(options.stains)}
        error={errors.stains}
      />
      <Select
        variant="stacked"
        label="Smell"
        placeholder="No Smell, Minor or Major"
        value={values.smell}
        onChange={(event) => onChange("smell", event.target.value)}
        options={toSelectOptions(options.smell)}
        error={errors.smell}
      />
      <Select
        variant="stacked"
        label="Pilling"
        placeholder="Rating 1 to 5"
        value={values.pilling}
        onChange={(event) => onChange("pilling", event.target.value)}
        options={toSelectOptions(options.pilling)}
        error={errors.pilling}
      />
      <div className="sm:col-span-2">
        <Select
          variant="stacked"
          label="Holes"
          placeholder="No Holes, Minor or Major"
          value={values.holes}
          onChange={(event) => onChange("holes", event.target.value)}
          options={toSelectOptions(options.holes)}
          error={errors.holes}
        />
      </div>
    </div>
  );
}
