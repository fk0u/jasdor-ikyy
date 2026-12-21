import * as React from "react";
import { cn } from "@/lib/utils";

type BadgeVariant =
  | "gold"
  | "espresso"
  | "roast"
  | "promo"
  | "new"
  | "success"
  | "danger"
  | "neutral";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const badgeStyles: Record<BadgeVariant, string> = {
  gold: "bg-gold-soft text-[#7B590F] border border-gold/30",
  espresso: "bg-espresso text-cream-50",
  roast: "bg-roast-soft text-roast border border-roast/20",
  promo: "bg-danger text-white font-semibold",
  new: "bg-obsidian text-cream-50 font-semibold",
  success: "bg-success-soft text-success border border-success/20",
  danger: "bg-danger-soft text-danger border border-danger/20",
  neutral: "bg-cream-200 text-ink-secondary border border-ink/[0.06]",
};

export function Badge({
  className,
  variant = "neutral",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide leading-tight whitespace-nowrap",
        badgeStyles[variant],
        className
      )}
      {...props}
    />
  );
}
