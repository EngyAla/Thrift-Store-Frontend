import type { ReactNode } from "react";

/** Centred card used by the password-recovery screens. */
export function AuthCard({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <div className="container-page flex justify-center pb-16 pt-10 sm:pt-16">
      <div className="card-surface w-full max-w-xl px-6 py-8 sm:px-10 sm:py-10">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="app-title mt-4 text-[30px] sm:text-[36px]">{title}</h1>
        {description ? <p className="mt-3 text-[15px] leading-relaxed text-muted">{description}</p> : null}
        <div className="mt-8">{children}</div>
      </div>
    </div>
  );
}
