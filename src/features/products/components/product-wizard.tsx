"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { DataError } from "@/components/shared/data-error";
import { Alert } from "@/components/ui/alert";
import { Button, LinkButton } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { invalidateApiCache } from "@/lib/api-cache";
import { useApiData } from "@/lib/use-api-data";
import { ApiError } from "@/services/api-client";
import { catalogService } from "@/services/catalog.service";
import { productsService } from "@/services/products.service";
import type { Product } from "@/types/product";
import {
  EMPTY_FORM,
  basicIssues,
  characteristicIssues,
  toProductInput,
  type ProductFormValues,
} from "../form";
import { ImageUploader } from "./image-uploader";
import { BasicFields, ConditionFields, StyleFields } from "./product-fields";

const STEPS = [
  { number: 1, short: "Basic information", title: "Basic information", description: "Describe the item. These details are used by both models." },
  {
    number: 2,
    short: "Clothing characteristics",
    title: "Clothing characteristics",
    description: "Tell us about the cut, condition and any damage.",
  },
  { number: 3, short: "Review", title: "Review product information", description: "Check all 16 model inputs before you submit." },
];

function ReviewSection({ title, entries }: { title: string; entries: Array<[string, string]> }) {
  return (
    <section className="card-surface p-6 sm:p-8">
      <h2 className="text-lg font-semibold tracking-tight text-forest">{title}</h2>
      <dl className="mt-5 grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
        {entries.map(([label, value]) => (
          <div key={label} className={cn(label === "Holes" && "sm:col-span-2 lg:col-span-1")}>
            <dt className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted">{label}</dt>
            <dd className="mt-1 text-[15px] text-ink">{value || "—"}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function ProductWizard() {
  const router = useRouter();
  const { toast } = useToast();
  const optionsState = useApiData("catalog-options", () => catalogService.getOptions());

  const [step, setStep] = useState(1);
  const [values, setValues] = useState<ProductFormValues>(EMPTY_FORM);
  const [images, setImages] = useState<File[]>([]);
  const [imageError, setImageError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<Product | null>(null);

  const onChange = <K extends keyof ProductFormValues>(key: K, value: ProductFormValues[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  };

  const goToStep = (target: number) => {
    if (target < step) {
      setStep(target);
      return;
    }
    if (target === 2) {
      const issues = basicIssues(values);
      setErrors(issues);
      if (!images.length) setImageError("Add at least one photo to continue.");
      if (Object.keys(issues).length > 0 || !images.length) return;
    }
    if (target === 3) {
      const issues = characteristicIssues(values);
      setErrors(issues);
      if (Object.keys(issues).length > 0) return;
    }
    setImageError(null);
    setStep(target);
  };

  const onSubmit = async () => {
    const issues = { ...basicIssues(values), ...characteristicIssues(values) };
    setErrors(issues);
    setSubmitError(null);

    if (!images.length) {
      setImageError("Add at least one photo to continue.");
      setStep(1);
      return;
    }
    if (Object.keys(issues).length > 0) {
      const inBasic = Object.keys(issues).some((key) => key in basicIssues(values));
      setStep(inBasic ? 1 : 2);
      return;
    }

    setSubmitting(true);
    try {
      const product = await productsService.create(toProductInput(values), images);
      invalidateApiCache();
      setCreated(product);
      toast({ tone: "success", title: "Product added", description: "Your listing is now live." });
    } catch (caught) {
      if (caught instanceof ApiError) {
        setSubmitError(caught.message);
        setErrors(caught.fieldErrors);
        if (caught.code === "PRODUCT_IMAGE_REQUIRED") {
          setImageError("Add at least one photo to continue.");
          setStep(1);
        }
      } else {
        setSubmitError("We could not save the product. Try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (optionsState.loading) {
    return (
      <div className="container-page pb-14">
        <PageHeader eyebrow="Add product" title="Basic information" description="Loading the catalog vocabularies…" />
        <Skeleton className="mt-8 h-96 w-full" />
      </div>
    );
  }

  if (optionsState.error || !optionsState.data) {
    return (
      <div className="container-page pb-14">
        <PageHeader eyebrow="Add product" title="Basic information" />
        <div className="mt-8">
          <DataError
            error={optionsState.error ?? new Error("Catalog options are unavailable.")}
            onRetry={optionsState.reload}
            title="Catalog unavailable"
          />
        </div>
      </div>
    );
  }

  const options = optionsState.data;

  if (created) {
    return (
      <div className="container-page pb-14">
        <PageHeader eyebrow="Add product" title="A new chapter starts here." display />
        <div className="mt-6 max-w-2xl space-y-5">
          <Alert tone="success" title="You're all set.">
            Your listing is now live.
          </Alert>
          <p className="text-[15px] text-ink/80">
            {created.name} is published. Add an evaluation whenever you are ready to see its predicted price and
            recommended use.
          </p>
          <div className="flex flex-col items-start gap-3">
            <LinkButton href={`/products/${created.id}`} className="w-full sm:w-auto">
              View Product
            </LinkButton>
            <LinkButton href="/dashboard" variant="secondary" className="w-full sm:w-auto">
              View Dashboard
            </LinkButton>
          </div>
        </div>
      </div>
    );
  }

  const current = STEPS[step - 1];

  return (
    <div className="container-page pb-14">
      <PageHeader eyebrow="Add product" title={current.title} description={current.description} />

      <ol className="mt-6 flex flex-wrap gap-2">
        {STEPS.map((item) => {
          const state = item.number === step ? "current" : item.number < step ? "done" : "todo";
          return (
            <li key={item.number}>
              <button
                type="button"
                onClick={() => goToStep(item.number)}
                aria-current={state === "current" ? "step" : undefined}
                className={cn(
                  "flex h-9 items-center gap-2 rounded-full px-4 text-[13px] transition-colors",
                  state === "current" && "bg-forest font-medium text-white",
                  state === "done" && "bg-sage text-forest hover:bg-[#abbf9b]",
                  state === "todo" && "bg-sand text-forest/60",
                )}
              >
                <span className="font-semibold">{item.number}</span>
                {item.short}
              </button>
            </li>
          );
        })}
      </ol>

      <div className="card-surface mt-6 p-5 sm:p-8">
        {submitError ? (
          <Alert tone="error" className="mb-6" title="Something needs attention.">
            {submitError}
          </Alert>
        ) : null}

        {step === 1 ? (
          <div className="space-y-8">
            <section>
              <h2 className="text-lg font-semibold tracking-tight text-forest">Item details</h2>
              <div className="mt-4">
                <BasicFields values={values} options={options} errors={errors} onChange={onChange} />
              </div>
            </section>
            <section>
              <h2 className="text-lg font-semibold tracking-tight text-forest">Product image</h2>
              <div className="mt-4">
                <ImageUploader files={images} onChange={setImages} error={imageError ?? undefined} onError={setImageError} />
              </div>
            </section>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="space-y-8">
            <section>
              <h2 className="text-lg font-semibold tracking-tight text-forest">Style</h2>
              <div className="mt-4">
                <StyleFields values={values} options={options} errors={errors} onChange={onChange} />
              </div>
            </section>
            <section>
              <h2 className="text-lg font-semibold tracking-tight text-forest">Condition and damage</h2>
              <div className="mt-4">
                <ConditionFields values={values} options={options} errors={errors} onChange={onChange} />
              </div>
            </section>
            <p className="text-xs text-muted">All fields are required. Please complete every field to continue.</p>
          </div>
        ) : null}

        {step === 3 ? (
          <div className="space-y-5">
            <ReviewSection
              title="Basic information"
              entries={[
                ["Name", values.name],
                ["Category", values.category],
                ["Brand", values.brand],
                ["Type", values.type],
                ["Size", values.size],
                ["Season", values.season],
                ["Material", values.material],
                ["Colours", values.colors.join(", ")],
              ]}
            />
            <ReviewSection
              title="Clothing characteristics"
              entries={[
                ["Cut", values.cut.join(", ")],
                ["Pattern", values.pattern],
                ["Trend", values.trend],
                ["Style holes", values.styleHoles],
              ]}
            />
            <ReviewSection
              title="Condition and damage information"
              entries={[
                ["Condition", values.condition],
                ["Stains", values.stains],
                ["Smell", values.smell],
                ["Pilling", values.pilling],
                ["Holes", values.holes],
              ]}
            />
            <p className="text-xs text-muted">
              {images.length} {images.length === 1 ? "photo" : "photos"} attached. The first photo becomes the cover.
            </p>
          </div>
        ) : null}
      </div>

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:items-center">
        <Button variant="secondary" onClick={() => router.push("/my-products")} className="sm:mr-auto">
          Cancel
        </Button>
        {step > 1 ? (
          <Button variant="secondary" onClick={() => goToStep(step - 1)}>
            Back
          </Button>
        ) : null}
        {step < 3 ? (
          <Button onClick={() => goToStep(step + 1)}>
            {step === 1 ? "Next: Characteristics" : "Next: Review"}
          </Button>
        ) : (
          <>
            <Button variant="secondary" onClick={() => setStep(2)}>
              Edit Information
            </Button>
            <Button onClick={onSubmit} loading={submitting}>
              Submit Product
            </Button>
          </>
        )}
      </div>
    </div>
  );
}