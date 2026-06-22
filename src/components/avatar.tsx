import { memo } from "react";
// Optimized Avatar component with memoization to prevent redundant re-renders
// when used in large lists like the global feed.
import { cn } from "@/lib/utils";

type AvatarProps = {
  src?: string | null;
  username?: string | null;
  name?: string | null;
  size?: number;
  className?: string;
};

export const Avatar = memo(function Avatar({
  src,
  username,
  name,
  size = 40,
  className,
}: AvatarProps) {
  const seed = username || name || "v";
  const fallback =
    src ||
    `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(seed)}&backgroundColor=6b21d6,4338ca,f97316&backgroundType=gradientLinear`;

  return (
    <img
      src={fallback}
      alt={name || username || "avatar"}
      width={size}
      height={size}
      className={cn("rounded-full object-cover bg-g1 ring-1 ring-g2", className)}
      style={{ width: size, height: size }}
      loading="lazy"
    />
  );
});
