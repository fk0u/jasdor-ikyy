import type { BrandName } from "@/types";
import { getBrandTheme } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  brand: BrandName;
  size?: "xs" | "sm" | "md";
  className?: string;
}

const sizeClasses = {
  xs: "h-5 px-2 max-w-[74px]",
  sm: "h-7 px-2.5 max-w-[96px]",
  md: "h-9 px-3.5 max-w-[128px]",
};

const imgClasses = {
  xs: "h-3 max-w-[58px]",
  sm: "h-4 max-w-[76px]",
  md: "h-5 max-w-[100px]",
};

/**
 * Renders the official brand logo from /public/brands on a crisp stone pill
 * so dark/colored marks always maintain high contrast on dark roast surfaces.
 */
export function BrandLogo({ brand, size = "sm", className }: BrandLogoProps) {
  const theme = getBrandTheme(brand);

  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-full bg-stage border border-black/[0.06] shrink-0 overflow-hidden",
        sizeClasses[size],
        className
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={theme.logo}
        alt={theme.name}
        width={64}
        height={20}
        loading="lazy"
        decoding="async"
        className={cn("w-auto object-contain select-none", imgClasses[size])}
      />
    </span>
  );
}
