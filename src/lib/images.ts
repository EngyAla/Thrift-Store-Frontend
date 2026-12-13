/** Local shot used whenever the API has no image for a listing. */
export const PRODUCT_IMAGE_FALLBACK = "/category-shirts.jpg";

export function imageSrc(value?: string | null): string {
  const trimmed = value?.trim();
  return trimmed ? trimmed : PRODUCT_IMAGE_FALLBACK;
}