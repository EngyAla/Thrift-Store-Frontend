import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { SpinnerIcon } from "./icons";

export type ButtonVariant = "primary" | "secondary" | "sage" | "ghost" | "danger" | "link";
export type ButtonSize = "sm" | "md" | "lg";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "bg-forest text-white border border-forest hover:bg-forest-deep hover:border-forest-deep",
  secondary: "bg-white text-forest border border-forest hover:bg-cream-deep",
  sage: "bg-sage text-forest border border-sage hover:bg-[#abbf9b]",
  ghost: "bg-transparent text-forest border border-transparent hover:bg-cream-deep",
  danger: "bg-rust text-white border border-rust hover:bg-[#9a4f34]",
  link: "bg-transparent text-forest border-0 underline-offset-4 hover:underline",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-[13px]",
  md: "h-11 px-6 text-sm",
  lg: "h-12 px-7 text-[15px]",
};

export function buttonStyles(options: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
} = {}): string {
  const { variant = "primary", size = "md", fullWidth, className } = options;
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-200 ease-out active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100",
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    fullWidth && "w-full",
    className,
  );
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
}

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  fullWidth = false,
  className,
  children,
  disabled,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonStyles({ variant, size, fullWidth, className })}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <SpinnerIcon className="h-4 w-4" /> : null}
      {children}
    </button>
  );
}

interface LinkButtonProps {
  href: string;
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
  prefetch?: boolean;
}

export function LinkButton({
  href,
  children,
  variant = "primary",
  size = "md",
  fullWidth = false,
  className,
  prefetch,
}: LinkButtonProps) {
  return (
    <Link href={href} prefetch={prefetch} className={buttonStyles({ variant, size, fullWidth, className })}>
      {children}
    </Link>
  );
}
