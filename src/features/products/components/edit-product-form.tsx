"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { DataError, isNotFound } from "@/components/shared/data-error";
import { Alert } from "@/components/ui/alert";
import { Button, LinkButton } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { invalidateApiCache } from "@/lib/api-cache";
import { useApiData } from "@/lib/use-api-data";
import { ApiError } from "@/services/api-client";
import { catalogService } from "@/services/catalog.service";
import { productsService } from "@/services/products.service";
import {
  basicIssues,
  characteristicIssues,
  formFromProduct,
  toProductInput,
  type ProductFormValues,
} from "../form";
import { BasicFields, ConditionFields, StyleFields } from "./product-fields";

export function EditProductForm({ productId }: { productId: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const productState = useApiData(productId, () => productsService.get(productId));
  const optionsState = useApiData("catalog-options", () => catalogService.getOptions());

  const [values, setValues] = useState<ProductFormValues | null>(null);
  const [loadedId, setLoadedId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (productState.data && loadedId !== productState.data.id) {
      setValues(formFromProduct(productState.data));
      setLoadedId(productState.data.id);
    }
  }, [productState.data, loadedId]);

  if (productState.loading || optionsState.loading) {
    return (
      <div className="container-page pb-14">
        <Skeleton className="mt-10 h-8 w-64" />
        <Skeleton className="mt-8 h-96 w-full" />
      </div>
    );
  }

  if (productState.error) {
    if (isNotFound(productState.error)) {
      return (
        <div className="container-page pb-14">
          <EmptyState
            title="Product not found"
            description="This listing may have been removed, or the link may be incomplete."
            action={<LinkButton href="/my-products">Back to My Products</LinkButton>}
          />
        </div>
      );
    }
    return (
      <div className="container-page pb-14 pt-8">
        <DataError error={productState.error} onRetry={productState.reload} title="Product unavailable" />
      </div>
    );
  }

  if (optionsState.error || !optionsState.data) {
    return (
      <div className="container-page pb-14 pt-8">
        <DataError
          error={optionsState.error ?? new Error("Catalog options are unavailable.")}
          onRetry={optionsState.reload}
          title="Catalog unavailable"
        />
      </div>
    );
  }

  const product = productState.data;
  if (!product) return null;

  if (!product.isOwner) {
    return (
      <div className="container-page pb-14 pt-8">
        <Alert tone="error" title="Only the owner can edit this product.">
          You can still view the listing and its evaluation.
        </Alert>
        <LinkButton href={`/products/${product.id}`} variant="secondary" className="mt-6">
          View product
        </LinkButton>
      </div>
    );
  }

  if (!values) return null;

  const options = optionsState.data;

  const onChange = <K extends keyof ProductFormValues>(key: K, value: ProductFormValues[K]) => {
    setValues((current) => (current ? { ...current, [key]: value } : current));
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  };

  const onSubmit = async () => {
    const issues = { ...basicIssues(values), ...characteristicIssues(values) };
    setErrors(issues);
    setSubmitError(null);
    if (Object.keys(issues).length > 0) return;

    setSubmitting(true);
    try {
      await productsService.update(product.id, toProductInput(values));
      invalidateApiCache();
      toast({ tone: "success", title: "Product updated", description: "Your changes have been saved." });
      router.push(`/products/${product.id}`);
    } catch (caught) {
      if (caught instanceof ApiError) {
        setSubmitError(caught.message);
        setErrors(caught.fieldErrors);
      } else {
        setSubmitError("We could not save the changes. Try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-page pb-14">
      <PageHeader
        eyebrow="My products"
        title="Edit product"
        description="Same 16 fields as Add Product, with the current values."
      />

      <div className="card-surface mt-6 p-5 sm:p-8">
        {submitError ? (
          <Alert tone="error" className="mb-6" title="Something needs attention.">
            {submitError}
          </Alert>
        ) : null}

        <section>
          <h2 className="text-lg font-semibold tracking-tight text-forest">Basic information</h2>
          <div className="mt-4">
            <BasicFields values={values} options={options} errors={errors} onChange={onChange} />
          </div>
        </section>

        <section className="mt-8">
          <h2 className="text-lg font-semibold tracking-tight text-forest">Clothing characteristics</h2>
          <div className="mt-4">
            <StyleFields values={values} options={options} errors={errors} onChange={onChange} />
          </div>
        </section>

        <section className="mt-8">
          <h2 className="text-lg font-semibold tracking-tight text-forest">Condition and damage</h2>
          <div className="mt-4">
            <ConditionFields values={values} options={options} errors={errors} onChange={onChange} />
          </div>
        </section>

        <p className="mt-6 text-xs text-muted">
          Photos are managed at upload time, so the current cover stays on the listing. Editing fields marks any saved
          evaluation as needing a refresh.
        </p>
      </div>

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
        <Button variant="secondary" onClick={() => router.push("/my-products")} className="sm:mr-auto">
          Cancel
        </Button>
        <Button onClick={onSubmit} loading={submitting}>
          Update Product
        </Button>
      </div>
    </div>
  );
}