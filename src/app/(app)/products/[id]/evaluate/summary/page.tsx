import type { Metadata } from "next";
import { EvaluationSummary } from "@/features/predictions/components/evaluation-summary";

export const metadata: Metadata = { title: "Evaluation summary" };

export default async function SummaryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EvaluationSummary productId={id} />;
}