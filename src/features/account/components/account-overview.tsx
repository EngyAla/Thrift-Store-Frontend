"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { useSession } from "@/components/shared/session-provider";
import { LinkButton } from "@/components/ui/button";
import { formatDate } from "@/lib/format";
import { AccountNav } from "./account-nav";
import { UserAvatar } from "./user-avatar";

export function AccountOverview() {
  const router = useRouter();
  const { user, signOut } = useSession();

  if (!user) return null;

  const location = [user.city, user.country].filter(Boolean).join(", ");

  const onSignOut = async () => {
    await signOut();
    router.replace("/");
  };

  return (
    <div className="container-page pb-16">
      <PageHeader
        eyebrow="Account"
        title="Your wardrobe. Your world."
        description="Manage your products, evaluations and account details."
        display
      />

      <div className="mt-10 grid gap-10 lg:grid-cols-[180px_minmax(0,1fr)] lg:gap-14">
        <AccountNav />

        <div>
          <section className="card-surface flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-4">
              <UserAvatar name={user.fullName} imageUrl={user.profileImageUrl} size="lg" />
              <div className="min-w-0">
                <p className="truncate text-xl font-semibold tracking-tight text-forest">{user.fullName}</p>
                <p className="mt-1 truncate text-sm text-muted">
                  {user.email}
                  {user.roleLabel ? ` · ${user.roleLabel}` : ""}
                </p>
                <p className="mt-0.5 truncate text-xs text-muted">{location || "Location not shared"}</p>
              </div>
            </div>
            <LinkButton href="/account/edit" variant="secondary" size="sm" className="shrink-0 self-start sm:self-auto">
              Edit profile
            </LinkButton>
          </section>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <section className="card-surface p-6">
              <h2 className="text-lg font-semibold tracking-tight text-forest">Prediction History</h2>
              <p className="mt-2 text-sm text-muted">Review your price and usage evaluations.</p>
              <LinkButton href="/predictions" variant="secondary" size="sm" className="mt-5">
                Open
              </LinkButton>
            </section>
            <section className="card-surface p-6">
              <h2 className="text-lg font-semibold tracking-tight text-forest">My Products</h2>
              <p className="mt-2 text-sm text-muted">View, edit and evaluate your products.</p>
              <LinkButton href="/my-products" variant="secondary" size="sm" className="mt-5">
                Open
              </LinkButton>
            </section>
          </div>

          <section className="card-surface mt-5 p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-lg font-semibold tracking-tight text-forest">Account settings</h2>
              <LinkButton href="/account/settings" variant="secondary" size="sm">
                Manage settings
              </LinkButton>
            </div>

            <dl className="mt-5 grid gap-4 border-t border-line pt-5 sm:grid-cols-3">
              <div>
                <dt className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted">Name</dt>
                <dd className="mt-1 truncate text-[15px] text-ink">{user.fullName}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted">Email</dt>
                <dd className="mt-1 truncate text-[15px] text-ink">{user.email}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted">Profile image</dt>
                <dd className="mt-1 text-[15px] text-ink">{user.profileImageUrl ? "Added" : "Not added"}</dd>
              </div>
            </dl>
          </section>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex h-10 items-center rounded-lg border border-line-strong px-5 text-sm text-forest transition-colors hover:bg-cream-deep"
            >
              Logout
            </button>
            <p className="text-xs text-muted">
              Member since {formatDate(user.createdAt)} ·{" "}
              <Link href="/sustainability" className="underline-offset-4 hover:underline">
                Learn about circular fashion
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}