import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthCard } from "@/features/auth/components/auth-card";
import { ResetPasswordForm } from "@/features/auth/components/reset-password-form";
import { PageLoader } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Choose a new password" };

export default function ResetPasswordPage() {
  return (
    <AuthCard
      eyebrow="Account"
      title="Choose a new password"
      description="Reset links can only be used once. Pick something you have not used before."
    >
      <Suspense fallback={<PageLoader label="Checking your reset link" />}>
        <ResetPasswordForm />
      </Suspense>
    </AuthCard>
  );
}
