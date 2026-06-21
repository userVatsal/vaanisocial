import { memo } from "react";
import { cn } from "@/lib/utils";

type AvatarProps = {
  src?: string | null;
  username?: string | null;
  name?: string | null;
  size?: number;
  className?: string;
};

/**
 * Optimized Avatar component using React.memo to prevent unnecessary re-renders.
 * Standard Avatar is frequently used in feeds and lists.
 */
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
