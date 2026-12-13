"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { authService } from "@/services/auth.service";
import { ApiError } from "@/services/api-client";
import { isEmail } from "@/lib/utils";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!isEmail(email)) {
      setError("Enter the email address linked to your account.");
      return;
    }

    setSubmitting(true);
    try {
      await authService.forgotPassword({ email: email.trim() });
      setSent(true);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "We could not send the link. Try again shortly.");
    } finally {
      setSubmitting(false);
    }
  }

  if (sent) {
    return (
      <div className="space-y-6">
        <Alert tone="success" title="Check your inbox">
          If that address belongs to an account, a single-use reset link is on its way. The link replaces any earlier
          request.
        </Alert>
        <Link
          href="/login"
          className="flex h-12 w-full items-center justify-center rounded-lg border border-forest bg-white text-sm text-forest transition-colors hover:bg-cream-deep"
        >
          Back to Login
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {error ? <Alert tone="error">{error}</Alert> : null}

      <Input
        label="Email"
        type="email"
        name="email"
        autoComplete="email"
        placeholder="you@example.com"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />

      <Button type="submit" loading={submitting} fullWidth>
        Send reset link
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
