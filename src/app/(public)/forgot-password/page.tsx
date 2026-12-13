import type { Metadata } from "next";
import { AuthCard } from "@/features/auth/components/auth-card";
import { ForgotPasswordForm } from "@/features/auth/components/forgot-password-form";

export const metadata: Metadata = { title: "Reset your password" };

export default function ForgotPasswordPage() {
  return (
    <AuthCard
      eyebrow="Account"
      title="Reset your password"
      description="Enter your email and we will send a link to reset your password."
    >
      <ForgotPasswordForm />
    </AuthCard>
  );
}
