import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthShell } from "@/features/auth/components/auth-shell";
import { LoginForm } from "@/features/auth/components/login-form";
import { PageLoader } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Login" };

export default function LoginPage() {
  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Welcome back."
      description="Your next chapter starts here. Browse, sell and keep good clothes going."
    >
      <Suspense fallback={<PageLoader label="Preparing sign in" />}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
