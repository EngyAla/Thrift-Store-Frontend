"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authService } from "@/services/auth.service";
import { ApiError } from "@/services/api-client";
import { isEmail, passwordIssue } from "@/lib/utils";
import { useSession } from "@/components/shared/session-provider";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";

export function SignupForm() {
  const router = useRouter();
  const { setUser } = useSession();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  function validate() {
    const issues: Record<string, string> = {};
    if (fullName.trim().length < 2) issues.fullName = "Enter your full name.";
    if (!isEmail(email)) issues.email = "Enter a valid email address.";
    const passwordProblem = passwordIssue(password);
    if (passwordProblem) issues.password = passwordProblem;
    if (password !== confirmPassword) issues.confirmPassword = "Passwords do not match.";
    return issues;
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const issues = validate();
    setFieldErrors(issues);
    if (Object.keys(issues).length > 0) return;

    setSubmitting(true);
    try {
      const { user } = await authService.register({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        confirmPassword,
      });
      setUser(user);
      router.replace("/dashboard");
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
        label="Full name"
        name="fullName"
        autoComplete="name"
        placeholder="Nour Ahmed"
        value={fullName}
        onChange={(event) => setFullName(event.target.value)}
        error={fieldErrors.fullName}
      />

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
        autoComplete="new-password"
        placeholder="••••••••••"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        error={fieldErrors.password}
      />

      <Input
        label="Confirm password"
        type="password"
        name="confirmPassword"
        autoComplete="new-password"
        placeholder="••••••••••"
        value={confirmPassword}
        onChange={(event) => setConfirmPassword(event.target.value)}
        error={fieldErrors.confirmPassword}
      />

      <p className="text-xs leading-relaxed text-muted">
        Use 8+ characters with a mix of letters and numbers.
        <br />
        By creating an account, you accept the sample terms and privacy notice.
      </p>

      <div className="space-y-4 pt-1">
        <Button type="submit" loading={submitting} className="w-full sm:w-[190px]">
          Create account
        </Button>
        <Link
          href="/login"
          className="flex h-11 w-full items-center justify-center rounded-lg border border-forest bg-white text-sm text-forest transition-colors hover:bg-cream-deep sm:w-[268px]"
        >
          Already a member? Login
        </Link>
      </div>
    </form>
  );
}
