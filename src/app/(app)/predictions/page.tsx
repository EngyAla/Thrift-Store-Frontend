import type { Metadata } from "next";
import { PredictionHistory } from "@/features/predictions/components/prediction-history";

export const metadata: Metadata = { title: "Prediction history" };

export default function PredictionsPage() {
  return <PredictionHistory />;
}