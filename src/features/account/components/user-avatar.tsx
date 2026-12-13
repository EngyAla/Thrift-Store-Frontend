import Image from "next/image";
import { cn, initials } from "@/lib/utils";

const SIZES = {
  sm: "h-11 w-11 text-sm",
  md: "h-16 w-16 text-lg",
  lg: "h-24 w-24 text-2xl",
} as const;

/** Profile photo with an initials fallback. */
export function UserAvatar({
  name,
  imageUrl,
  size = "md",
  className,
}: {
  name: string;
  imageUrl?: string | null;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  if (imageUrl) {
    return (
      <span className={cn("relative block shrink-0 overflow-hidden rounded-full bg-cream-deep", SIZES[size], className)}>
        <Image src={imageUrl} alt={name} fill sizes="96px" className="object-cover" />
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-sand font-semibold text-forest",
        SIZES[size],
        className,
      )}
    >
      {initials(name) || "?"}
    </span>
  );
}