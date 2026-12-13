import type { Metadata } from "next";
import { EvaluationEntry } from "@/features/predictions/components/evaluation-entry";

export const metadata: Metadata = { title: "Evaluate product" };

export default async function EvaluatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EvaluationEntry productId={id} />;
}