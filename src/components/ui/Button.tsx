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
  primary: "bg-sage text-canvas font-semibold shadow-pill hover:bg-sage-hover",
  dark: "bg-canvas-subtle text-ink font-semibold border border-line-strong hover:border-sage/40",
  gold: "bg-roast text-canvas font-semibold hover:bg-roast-light",
  secondary:
    "bg-canvas-subtle text-ink font-medium hover:bg-canvas-hover border border-line",
  outline:
    "bg-canvas-elevated text-ink border border-line-strong hover:border-sage/50 hover:text-sage",
  ghost: "bg-transparent text-ink-secondary hover:text-ink hover:bg-ink/[0.06]",
  danger:
    "bg-danger/15 text-danger border border-danger/30 hover:bg-danger/25",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-xs rounded-full gap-1.5",
  md: "h-11 px-5 text-sm rounded-full gap-2",
  lg: "h-13 py-3.5 px-6 text-[14.5px] rounded-full gap-2.5",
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
        transition={{ type: "spring", stiffness: 460, damping: 30 }}
        disabled={disabled || isLoading}
        className={cn(
          "inline-flex items-center justify-center whitespace-nowrap select-none transition-colors duration-150 disabled:opacity-45 disabled:pointer-events-none",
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
