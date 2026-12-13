"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { useSession } from "@/components/shared/session-provider";
import { Alert } from "@/components/ui/alert";
import { Button, LinkButton } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";
import { isEmail } from "@/lib/utils";
import { ApiError } from "@/services/api-client";
import { profileService } from "@/services/profile.service";
import { AccountNav } from "./account-nav";
import { UserAvatar } from "./user-avatar";

const EMPTY_ERRORS = { fullName: "", email: "" };

export function ProfileForm() {
  const router = useRouter();
  const { toast } = useToast();
  const { user, setUser } = useSession();

  const [fullName, setFullName] = useState(user?.fullName ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [city, setCity] = useState(user?.city ?? "");
  const [errors, setErrors] = useState(EMPTY_ERRORS);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState(false);

  if (!user) return null;

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const nextErrors = { ...EMPTY_ERRORS };
    if (fullName.trim().length < 2) nextErrors.fullName = "Enter your full name.";
    if (!isEmail(email)) nextErrors.email = "Enter a valid email address.";
    setErrors(nextErrors);
    if (nextErrors.fullName || nextErrors.email) return;

    setSubmitting(true);
    try {
      const updated = await profileService.update({
        fullName: fullName.trim(),
        email: email.trim(),
        city: city.trim() || null,
      });
      setUser(updated);
      setSaved(true);
      toast({ tone: "success", title: "Profile saved", description: "Your details are up to date." });
    } catch (caught) {
      setFormError(caught instanceof ApiError ? caught.message : "We could not save your profile. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (saved) {
    return (
      <div className="container-page pb-16">
        <PageHeader
          eyebrow="Profile"
          title="Your profile is updated."
          description="Your details are saved to your account and used across ReValuate."
          display
        />
        <div className="mt-8 rounded-xl bg-sand-soft px-6 py-8">
          <LinkButton href="/account" variant="secondary">
            Back to Profile
          </LinkButton>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page pb-16">
      <PageHeader
        eyebrow="Profile"
        title="Make yourself at home."
        description="Keep your details accurate so buyers know who they are dealing with."
        display
      />

      <div className="mt-10 grid gap-10 lg:grid-cols-[180px_minmax(0,1fr)] lg:gap-14">
        <AccountNav />

        <form onSubmit={onSubmit} noValidate className="max-w-2xl">
          <div className="flex items-center gap-5">
            <UserAvatar name={user.fullName} imageUrl={user.profileImageUrl} size="lg" />
            <div>
              <p className="text-[15px] font-medium text-forest">{user.fullName}</p>
              <Link href="/account/settings" className="mt-1 inline-block text-sm text-forest underline-offset-4 hover:underline">
                Change photo
              </Link>
            </div>
          </div>

          {formError ? (
            <Alert tone="error" className="mt-6">
              {formError}
            </Alert>
          ) : null}

          <div className="mt-8 space-y-5">
            <Input
              label="Full name"
              name="fullName"
              autoComplete="name"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              error={errors.fullName}
            />
            <Input
              label="Email"
              type="email"
              name="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              error={errors.email}
              hint="Changing your email also changes how you sign in."
            />
            <Input
              label="City"
              name="city"
              autoComplete="address-level2"
              placeholder="Cairo"
              value={city}
              onChange={(event) => setCity(event.target.value)}
            />
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button type="submit" loading={submitting} className="justify-center">
              Save changes
            </Button>
            <Button type="button" variant="secondary" onClick={() => router.push("/account")} className="justify-center">
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}