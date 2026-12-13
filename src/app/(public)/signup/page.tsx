import type { Metadata } from "next";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { SignupForm } from "@/features/auth/components/signup-form";

export const metadata: Metadata = { title: "Sign up" };

export default function SignupPage() {
  return (
    <AuthShell
      eyebrow="Join ReValuate"
      title="A wardrobe with possibilities."
      description="Join a more thoughtful way to buy, sell and care for clothes."
    >
      <SignupForm />
    </AuthShell>
  );
}
