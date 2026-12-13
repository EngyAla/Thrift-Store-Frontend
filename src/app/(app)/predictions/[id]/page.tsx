import type { Metadata } from "next";
import { EvaluationDetail } from "@/features/predictions/components/evaluation-detail";

export const metadata: Metadata = { title: "Evaluation details" };

export default async function EvaluationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EvaluationDetail evaluationId={id} />;
}