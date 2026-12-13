import Image from "next/image";
import type { ReactNode } from "react";

export function AuthShell({
  eyebrow,
  title,
  description,
  children,
  wide = false,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <div className="container-page grid gap-10 pb-16 pt-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-20 lg:pb-24">
      <aside className="hidden lg:block">
        <div className="bg-forest px-10 py-12">
          <div className="relative aspect-[4/3] overflow-hidden">
            <Image
              src="/images/hero-shoppers.jpg"
              alt="Two people wearing pre-loved clothes"
              fill
              priority
              sizes="(min-width: 1024px) 38vw, 100vw"
              className="object-cover"
            />
          </div>
          <h2 className="display-title mt-10 text-[38px] leading-[1.1] text-white">
            Good style.
            <br />
            A fresh perspective.
          </h2>
          <p className="mt-6 text-[15px] text-white/85">Give Your Clothes a New Life.</p>
        </div>
      </aside>

      <div className={wide ? "max-w-xl" : "max-w-lg"}>
        <div className="pt-6 lg:pt-16">
          {eyebrow ? <p className="eyebrow mb-4">{eyebrow}</p> : null}
          <h1 className="display-title text-[38px] sm:text-[46px]">{title}</h1>
          {description ? <p className="mt-4 text-[15px] leading-relaxed text-muted">{description}</p> : null}
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
