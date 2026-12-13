"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { useSession } from "@/components/shared/session-provider";
import { Alert } from "@/components/ui/alert";
import { Button, LinkButton } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { fileSizeMb, formatDate } from "@/lib/format";
import { ApiError } from "@/services/api-client";
import { profileService } from "@/services/profile.service";
import { AccountNav } from "./account-nav";
import { UserAvatar } from "./user-avatar";

const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];
// The API rejects avatars above 5 MB (UPLOAD_AVATAR_MAX_BYTES).
const MAX_BYTES = 5 * 1024 * 1024;

export function AccountSettings() {
  const router = useRouter();
  const { toast } = useToast();
  const { user, setUser, signOut } = useSession();
  const inputRef = useRef<HTMLInputElement>(null);

  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!user) return null;

  const onPick = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (inputRef.current) inputRef.current.value = "";
    if (!file) return;

    if (!ACCEPTED.includes(file.type)) {
      setError("Use a JPG, PNG or WebP photo.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError(`That photo is ${fileSizeMb(file.size)}. Choose one under 5 MB.`);
      return;
    }

    setError(null);
    setUploading(true);
    try {
      const updated = await profileService.uploadAvatar(file);
      setUser(updated);
      toast({ tone: "success", title: "Photo updated", description: "Your new profile photo is live." });
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "We could not upload that photo. Try again.");
    } finally {
      setUploading(false);
    }
  };

  const onRemove = async () => {
    setError(null);
    setRemoving(true);
    try {
      await profileService.removeAvatar();
      setUser({ ...user, profileImageUrl: null });
      toast({ tone: "success", title: "Photo removed" });
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "We could not remove that photo. Try again.");
    } finally {
      setRemoving(false);
    }
  };

  const onSignOut = async () => {
    await signOut();
    router.replace("/");
  };

  return (
    <div className="container-page pb-16">
      <PageHeader eyebrow="Account" title="Account settings" description="Your photo, personal details and session." />

      <div className="mt-10 grid gap-10 lg:grid-cols-[180px_minmax(0,1fr)] lg:gap-14">
        <AccountNav />

        <div className="max-w-2xl space-y-5">
          {error ? <Alert tone="error">{error}</Alert> : null}

          <section className="card-surface p-6">
            <h2 className="text-lg font-semibold tracking-tight text-forest">Profile photo</h2>
            <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center">
              <UserAvatar name={user.fullName} imageUrl={user.profileImageUrl} size="lg" />
              <div className="flex flex-wrap gap-3">
                <Button variant="secondary" size="sm" loading={uploading} onClick={() => inputRef.current?.click()}>
                  {user.profileImageUrl ? "Change photo" : "Upload photo"}
                </Button>
                {user.profileImageUrl ? (
                  <Button variant="ghost" size="sm" loading={removing} onClick={onRemove}>
                    Remove
                  </Button>
                ) : null}
                <input ref={inputRef} type="file" accept={ACCEPTED.join(",")} className="hidden" onChange={onPick} />
              </div>
            </div>
            <p className="mt-4 text-xs text-muted">JPG, PNG or WebP · up to 5 MB.</p>
          </section>

          <section className="card-surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold tracking-tight text-forest">Personal details</h2>
              <LinkButton href="/account/edit" variant="secondary" size="sm">
                Edit details
              </LinkButton>
            </div>
            <dl className="mt-5 divide-y divide-line border-t border-line">
              {[
                { label: "Full name", value: user.fullName },
                { label: "Email", value: user.email },
                { label: "City", value: user.city ?? "Not shared" },
                { label: "Country", value: user.country ?? "Not shared" },
              ].map((row) => (
                <div key={row.label} className="flex flex-wrap items-center justify-between gap-2 py-3.5">
                  <dt className="text-[13px] text-muted">{row.label}</dt>
                  <dd className="text-[15px] text-ink">{row.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="card-surface p-6">
            <h2 className="text-lg font-semibold tracking-tight text-forest">Session</h2>
            <p className="mt-2 text-sm text-muted">
              Signed in as {user.email}
              {user.roleLabel ? ` · ${user.roleLabel}` : ""}
            </p>
            <p className="mt-1 text-xs text-muted">Account created {formatDate(user.createdAt)}.</p>
            <Button variant="secondary" size="sm" className="mt-5" onClick={onSignOut}>
              Log out
            </Button>
          </section>
        </div>
      </div>
    </div>
  );
}