import type { Metadata } from "next";
import { UsageEvaluation } from "@/features/predictions/components/usage-evaluation";

export const metadata: Metadata = { title: "Usage prediction" };

export default async function UsageEvaluationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <UsageEvaluation productId={id} />;
}