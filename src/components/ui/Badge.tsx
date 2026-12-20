import * as React from "react";
import { cn } from "@/lib/utils";

type BadgeVariant = "gold" | "promo" | "new" | "success" | "danger" | "neutral";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const badgeStyles: Record<BadgeVariant, string> = {
  gold: "bg-gold/15 text-gold-light border border-gold/30",
  promo: "bg-danger-bg text-danger-soft border border-danger/25",
  new: "bg-gold-gradient text-obsidian-950 font-semibold border border-gold-light/40",
  success: "bg-success-bg text-success border border-success/25",
  danger: "bg-danger-bg text-danger border border-danger/25",
  neutral: "bg-white/[0.06] text-ink-secondary border border-white/[0.08]",
};

export function Badge({
  className,
  variant = "neutral",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium tracking-wide leading-tight whitespace-nowrap",
        badgeStyles[variant],
        className
      )}
      {...props}
    />
  );
}
