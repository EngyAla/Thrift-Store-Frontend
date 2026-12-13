"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { authService } from "@/services/auth.service";
import { ApiError } from "@/services/api-client";
import { passwordIssue } from "@/lib/utils";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";

export function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const issues: Record<string, string> = {};
    const problem = passwordIssue(password);
    if (problem) issues.password = problem;
    if (password !== confirmPassword) issues.confirmPassword = "Passwords do not match.";
    setFieldErrors(issues);
    if (Object.keys(issues).length > 0) return;

    setSubmitting(true);
    try {
      await authService.resetPassword({ token, password, confirmPassword });
      setDone(true);
    } catch (caught) {
      if (caught instanceof ApiError) {
        setError(caught.message);
        setFieldErrors(caught.fieldErrors);
      } else {
        setError("We could not reset the password. Try again shortly.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (!token) {
    return (
      <div className="space-y-6">
        <Alert tone="warning" title="This link is incomplete">
          Open the reset link from your email again, or request a new one.
        </Alert>
        <Link
          href="/forgot-password"
          className="flex h-12 w-full items-center justify-center rounded-lg bg-forest text-sm text-white"
        >
          Request a new link
        </Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className="space-y-6">
        <Alert tone="success" title="Password updated">
          Your password has changed and every other session was signed out.
        </Alert>
        <Link
          href="/login"
          className="flex h-12 w-full items-center justify-center rounded-lg bg-forest text-sm text-white"
        >
          Continue to Login
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {error ? <Alert tone="error">{error}</Alert> : null}

      <Input
        label="New password"
        type="password"
        autoComplete="new-password"
        placeholder="••••••••••"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        error={fieldErrors.password}
        hint="Use 8+ characters with a mix of letters and numbers."
      />

      <Input
        label="Confirm password"
        type="password"
        autoComplete="new-password"
        placeholder="••••••••••"
        value={confirmPassword}
        onChange={(event) => setConfirmPassword(event.target.value)}
        error={fieldErrors.confirmPassword}
      />

      <Button type="submit" loading={submitting} fullWidth>
        Update password
      </Button>

      <Link
        href="/login"
        className="flex h-12 w-full items-center justify-center rounded-lg border border-forest bg-white text-sm text-forest transition-colors hover:bg-cream-deep"
      >
        Back to Login
      </Link>
    </form>
  );
}
