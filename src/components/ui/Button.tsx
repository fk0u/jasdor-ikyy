"use client";

import * as React from "react";
import { motion, type HTMLMotionProps } from "framer-motion";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type ButtonVariant =
  | "primary"
  | "dark"
  | "secondary"
  | "ghost"
  | "danger"
  | "outline"
  | "gold";
type ButtonSize = "sm" | "md" | "lg" | "icon";

export interface ButtonProps
  extends Omit<HTMLMotionProps<"button">, "children"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  children: React.ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-espresso text-cream-50 font-semibold shadow-pill hover:bg-espresso-light",
  dark:
    "bg-obsidian text-cream-50 font-semibold shadow-soft hover:bg-obsidian-800",
  gold:
    "bg-gold text-obsidian font-semibold shadow-soft hover:bg-gold-light",
  secondary:
    "bg-cream-200 text-ink font-medium hover:bg-cream-300 border border-ink/[0.06]",
  outline:
    "bg-white/80 text-ink border border-ink/[0.14] hover:border-espresso/45 hover:text-espresso",
  ghost:
    "bg-transparent text-ink-secondary hover:text-ink hover:bg-ink/[0.05]",
  danger:
    "bg-danger-soft text-danger border border-danger/20 hover:bg-danger/15",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-xs rounded-full gap-1.5",
  md: "h-11 px-5 text-sm rounded-full gap-2",
  lg: "h-13 py-3.5 px-6 text-[15px] rounded-full gap-2.5",
  icon: "h-10 w-10 rounded-full p-0 justify-center",
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      isLoading = false,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <motion.button
        ref={ref}
        whileTap={disabled || isLoading ? undefined : { scale: 0.96 }}
        transition={{ type: "spring", stiffness: 520, damping: 32 }}
        disabled={disabled || isLoading}
        className={cn(
          "inline-flex items-center justify-center whitespace-nowrap select-none transition-colors duration-200 disabled:opacity-45 disabled:pointer-events-none",
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        {...props}
      >
        {isLoading && <Loader2 className="h-4 w-4 animate-spin shrink-0" />}
        {children}
      </motion.button>
    );
  }
);

Button.displayName = "Button";
