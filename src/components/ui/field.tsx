import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import { ChevronDownIcon } from "./icons";

interface FieldShellProps {
  id?: string;
  label?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}

/** Default layout: label above a bordered control. */
export function Field({ id, label, hint, error, required, children, className }: FieldShellProps) {
  return (
    <div className={cn("w-full", className)}>
      {label ? (
        <label htmlFor={id} className="mb-2 block text-[13px] font-medium text-ink">
          {label}
          {required ? <span className="ml-0.5 text-rust">*</span> : null}
        </label>
      ) : null}
      {children}
      {error ? (
        <p className="mt-1.5 text-xs text-rust">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

/** Stacked layout used by the product wizard: a micro label lives inside the box. */
function StackedShell({
  id,
  label,
  hint,
  error,
  children,
  className,
}: FieldShellProps) {
  return (
    <div className={cn("w-full", className)}>
      <div
        className={cn(
          "rounded-lg border bg-white px-4 py-2.5 transition-colors focus-within:border-forest",
          error ? "border-rust" : "border-line-strong/70",
        )}
      >
        {label ? (
          <label htmlFor={id} className="block text-[11px] font-medium text-muted">
            {label}
          </label>
        ) : null}
        {children}
      </div>
      {error ? (
        <p className="mt-1.5 text-xs text-rust">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

export const inputClasses =
  "w-full rounded-lg border border-line-strong/70 bg-white px-4 text-[15px] text-ink placeholder:text-muted/80 transition-colors focus:border-forest focus:outline-none disabled:bg-cream-deep disabled:text-muted";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  variant?: "default" | "stacked";
  containerClassName?: string;
}

export function Input({
  label,
  hint,
  error,
  variant = "default",
  className,
  containerClassName,
  id,
  ...props
}: InputProps) {
  const control = (
    <input
      id={id}
      className={cn(
        variant === "stacked"
          ? "w-full border-0 bg-transparent p-0 pt-0.5 text-[15px] text-ink placeholder:text-muted/80 focus:outline-none disabled:text-muted"
          : cn(inputClasses, "h-12"),
        className,
      )}
      aria-invalid={Boolean(error) || undefined}
      {...props}
    />
  );

  if (variant === "stacked") {
    return (
      <StackedShell id={id} label={label} hint={hint} error={error} className={containerClassName}>
        {control}
      </StackedShell>
    );
  }

  return (
    <Field id={id} label={label} hint={hint} error={error} required={props.required} className={containerClassName}>
      {control}
    </Field>
  );
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hint?: string;
  error?: string;
  variant?: "default" | "stacked";
  placeholder?: string;
  containerClassName?: string;
  options: Array<{ value: string; label: string }>;
}

export function Select({
  label,
  hint,
  error,
  variant = "default",
  placeholder,
  options,
  className,
  containerClassName,
  id,
  ...props
}: SelectProps) {
  const isEmpty = !props.value;
  const control = (
    <div className="relative">
      <select
        id={id}
        className={cn(
          "w-full appearance-none bg-transparent pr-6 focus:outline-none",
          variant === "stacked"
            ? "border-0 py-0.5 text-[15px] text-ink disabled:text-muted"
            : cn(inputClasses, "h-12"),
          isEmpty && "text-muted/80",
          className,
        )}
        aria-invalid={Boolean(error) || undefined}
        {...props}
      >
        {placeholder ? (
          <option value="" disabled={props.required}>
            {placeholder}
          </option>
        ) : null}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute right-0 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
    </div>
  );

  if (variant === "stacked") {
    return (
      <StackedShell id={id} label={label} hint={hint} error={error} className={containerClassName}>
        {control}
      </StackedShell>
    );
  }

  return (
    <Field id={id} label={label} hint={hint} error={error} required={props.required} className={containerClassName}>
      {control}
    </Field>
  );
}

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export function Textarea({ label, hint, error, className, id, ...props }: TextareaProps) {
  return (
    <Field id={id} label={label} hint={hint} error={error} required={props.required}>
      <textarea
        id={id}
        className={cn(inputClasses, "min-h-28 py-3", className)}
        aria-invalid={Boolean(error) || undefined}
        {...props}
      />
    </Field>
  );
}

interface CheckboxProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export function Checkbox({ label, className, id, ...props }: CheckboxProps) {
  return (
    <label htmlFor={id} className={cn("inline-flex cursor-pointer items-center gap-2.5 text-sm text-ink", className)}>
      <input
        id={id}
        type="checkbox"
        className="h-4 w-4 rounded border-line-strong text-forest accent-forest"
        {...props}
      />
      <span>{label}</span>
    </label>
  );
}
