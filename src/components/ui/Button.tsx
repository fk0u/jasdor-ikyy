"use client";

import * as React from "react";
import { motion, type HTMLMotionProps } from "framer-motion";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "outline";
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
    "bg-gold-gradient text-obsidian-950 font-semibold shadow-gold-sm hover:brightness-105 active:brightness-95 border border-gold-light/30",
  secondary:
    "bg-obsidian-700/90 text-ink hover:bg-obsidian-600/90 border border-white/[0.08]",
  outline:
    "bg-transparent text-ink border border-white/[0.14] hover:border-gold/50 hover:text-gold-light",
  ghost:
    "bg-transparent text-ink-secondary hover:text-ink hover:bg-white/[0.06]",
  danger:
    "bg-danger-bg text-danger border border-danger/25 hover:bg-danger/20",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-xs rounded-[12px] gap-1.5",
  md: "h-11 px-5 text-sm rounded-[14px] gap-2",
  lg: "h-13 py-3.5 px-6 text-[15px] rounded-[16px] gap-2.5",
  icon: "h-10 w-10 rounded-[12px] p-0 justify-center",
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
        whileTap={disabled || isLoading ? undefined : { scale: 0.97 }}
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
