export function cn(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(" ");
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

/** Mirrors the API rule: at least 8 characters with a mix of letters and numbers. */
export function passwordIssue(value: string): string | null {
  if (value.length < 8) return "Use at least 8 characters.";
  if (!/[a-zA-Z]/.test(value) || !/\d/.test(value)) return "Mix letters and numbers.";
  return null;
}

export function displayName(fullName: string): string {
  const [first, last] = fullName.split(/\s+/).filter(Boolean);
  if (!last) return first ?? fullName;
  return `${first} ${last[0].toUpperCase()}.`;
}

export function safeNextPath(value: string | null | undefined, fallback = "/dashboard"): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return fallback;
  return value;
}
