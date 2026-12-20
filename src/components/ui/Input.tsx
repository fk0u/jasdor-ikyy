import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, error, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={cn(
          "w-full h-12 rounded-[14px] bg-obsidian-800/90 border px-4 text-[15px] text-ink placeholder:text-ink-tertiary transition-all duration-200 focus:outline-none",
          error
            ? "border-danger/60 focus:border-danger focus:ring-2 focus:ring-danger/20"
            : "border-white/[0.09] focus:border-gold/60 focus:ring-2 focus:ring-gold/15",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          className
        )}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, error, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        className={cn(
          "w-full min-h-[92px] rounded-[14px] bg-obsidian-800/90 border px-4 py-3 text-[15px] text-ink placeholder:text-ink-tertiary transition-all duration-200 focus:outline-none resize-none",
          error
            ? "border-danger/60 focus:border-danger focus:ring-2 focus:ring-danger/20"
            : "border-white/[0.09] focus:border-gold/60 focus:ring-2 focus:ring-gold/15",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          className
        )}
        {...props}
      />
    );
  }
);
Textarea.displayName = "Textarea";

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, error, children, ...props }, ref) => {
    return (
      <select
        ref={ref}
        className={cn(
          "w-full h-12 rounded-[14px] bg-obsidian-800/90 border px-4 text-[15px] text-ink transition-all duration-200 focus:outline-none appearance-none",
          error
            ? "border-danger/60 focus:border-danger focus:ring-2 focus:ring-danger/20"
            : "border-white/[0.09] focus:border-gold/60 focus:ring-2 focus:ring-gold/15",
          className
        )}
        {...props}
      >
        {children}
      </select>
    );
  }
);
Select.displayName = "Select";
