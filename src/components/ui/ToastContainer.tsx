"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Info, Sparkles, X } from "lucide-react";
import { useUIStore } from "@/store/useUIStore";
import { cn } from "@/lib/utils";
import type { ToastMessage } from "@/types";

const variantConfig: Record<
  ToastMessage["variant"],
  { icon: typeof CheckCircle2; ring: string; iconColor: string }
> = {
  success: {
    icon: CheckCircle2,
    ring: "border-success/30",
    iconColor: "text-success",
  },
  gold: {
    icon: Sparkles,
    ring: "border-gold/35",
    iconColor: "text-gold-light",
  },
  error: {
    icon: AlertCircle,
    ring: "border-danger/35",
    iconColor: "text-danger",
  },
  info: {
    icon: Info,
    ring: "border-white/15",
    iconColor: "text-ink-secondary",
  },
};

export function ToastContainer() {
  const toasts = useUIStore((s) => s.toasts);
  const removeToast = useUIStore((s) => s.removeToast);

  return (
    <div
      aria-live="polite"
      className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] flex flex-col items-center gap-2 w-[min(92vw,390px)] pointer-events-none safe-top"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => {
          const cfg = variantConfig[toast.variant];
          const Icon = cfg.icon;
          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: -24, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -16, scale: 0.94 }}
              transition={{ type: "spring", stiffness: 460, damping: 32 }}
              className={cn(
                "pointer-events-auto w-full glass-strong rounded-[16px] border px-3.5 py-3 shadow-elevated flex items-start gap-3",
                cfg.ring
              )}
            >
              <Icon className={cn("h-5 w-5 shrink-0 mt-0.5", cfg.iconColor)} />
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold text-ink leading-snug">
                  {toast.title}
                </p>
                {toast.description && (
                  <p className="text-[12px] text-ink-secondary leading-snug mt-0.5">
                    {toast.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                aria-label="Tutup notifikasi"
                className="text-ink-tertiary hover:text-ink transition-colors p-0.5 rounded-lg"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
