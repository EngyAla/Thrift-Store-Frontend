"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { authService } from "@/services/auth.service";
import { ApiError } from "@/services/api-client";
import { safeNextPath } from "@/lib/utils";
import { useSession } from "@/components/shared/session-provider";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox, Input } from "@/components/ui/field";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setUser } = useSession();
  const next = safeNextPath(searchParams.get("next"));

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setFieldErrors({});

    if (!email.trim() || !password) {
      setError("Enter your email and password to continue.");
      return;
    }

    setSubmitting(true);
    try {
      const { user } = await authService.login({ email: email.trim(), password, rememberMe });
      setUser(user);
      router.replace(next);
    } catch (caught) {
      if (caught instanceof ApiError) {
        setError(caught.message);
        setFieldErrors(caught.fieldErrors);
      } else {
        setError("We could not reach the service. Check your connection and try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {error ? <Alert tone="error">{error}</Alert> : null}

      <Input
        label="Email"
        type="email"
        name="email"
        autoComplete="email"
        placeholder="nour@example.com"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        error={fieldErrors.email}
      />

      <Input
        label="Password"
        type="password"
        name="password"
        autoComplete="current-password"
        placeholder="••••••••••"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        error={fieldErrors.password}
      />

      <div className="pt-1">
        <Checkbox
          id="remember-me"
          label="Remember me"
          checked={rememberMe}
          onChange={(event) => setRememberMe(event.target.checked)}
        />
      </div>

      <div className="space-y-4 pt-2">
        <Button type="submit" loading={submitting} className="w-full sm:w-[180px]">
          Login
        </Button>

        {/* <Link
          href="/forgot-password"
          className="flex h-11 w-full items-center justify-center rounded-lg border border-forest bg-white text-sm text-forest transition-colors hover:bg-cream-deep sm:w-[210px]"
        >
          Forgot password?
        </Link> */}

        <Link
          href="/signup"
          className="flex h-11 w-full items-center justify-center rounded-lg border border-forest bg-white text-sm text-forest transition-colors hover:bg-cream-deep sm:w-[210px]"
        >
          New here? Sign up
        </Link>
      </div>

      <p className="pt-2 text-[11px] text-muted">Your session is stored in a secure, http-only cookie.</p>
    </form>
  );
}
