import type { Metadata } from "next";
import { PriceEvaluation } from "@/features/predictions/components/price-evaluation";

export const metadata: Metadata = { title: "Price prediction" };

export default async function PriceEvaluationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PriceEvaluation productId={id} />;
}