"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Info, Sparkles, X } from "lucide-react";
import { useUIStore } from "@/store/useUIStore";
import { cn } from "@/lib/utils";
import type { ToastMessage } from "@/types";

const variantConfig: Record<
  ToastMessage["variant"],
  {
    icon: typeof CheckCircle2;
    ring: string;
    iconBg: string;
    iconColor: string;
    barColor: string;
  }
> = {
  success: {
    icon: CheckCircle2,
    ring: "border-emerald-400/30",
    iconBg: "bg-emerald-500/20",
    iconColor: "text-emerald-300",
    barColor: "bg-emerald-400",
  },
  gold: {
    icon: Sparkles,
    ring: "border-gold/35",
    iconBg: "bg-gold/20",
    iconColor: "text-gold-light",
    barColor: "bg-gold",
  },
  error: {
    icon: AlertCircle,
    ring: "border-red-400/35",
    iconBg: "bg-red-500/20",
    iconColor: "text-red-300",
    barColor: "bg-red-400",
  },
  info: {
    icon: Info,
    ring: "border-white/15",
    iconBg: "bg-white/10",
    iconColor: "text-cream-100",
    barColor: "bg-white/60",
  },
};

export function ToastContainer() {
  const toasts = useUIStore((s) => s.toasts);
  const removeToast = useUIStore((s) => s.removeToast);

  return (
    <div
      aria-live="polite"
      className="fixed top-4 left-1/2 -translate-x-1/2 z-[140] flex flex-col items-center gap-2 w-[min(92vw,390px)] pointer-events-none safe-top"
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
                "pointer-events-auto relative overflow-hidden w-full bg-[#151815]/95 backdrop-blur-xl text-[#F5F4EE] rounded-[20px] border px-3.5 py-3 shadow-dock flex items-center gap-3",
                cfg.ring
              )}
            >
              <span
                className={cn(
                  "h-9 w-9 rounded-full flex items-center justify-center shrink-0",
                  cfg.iconBg
                )}
              >
                <Icon className={cn("h-4.5 w-4.5", cfg.iconColor)} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold leading-snug">
                  {toast.title}
                </p>
                {toast.description && (
                  <p className="text-[11.5px] text-white/65 leading-snug mt-0.5 truncate">
                    {toast.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                aria-label="Tutup notifikasi"
                className="text-white/50 hover:text-white transition-colors p-1 rounded-full"
              >
                <X className="h-4 w-4" />
              </button>

              {/* Progress bar */}
              <motion.span
                initial={{ scaleX: 1 }}
                animate={{ scaleX: 0 }}
                transition={{ duration: 2.8, ease: "linear" }}
                className={cn(
                  "absolute bottom-0 left-0 right-0 h-[2.5px] origin-left opacity-80",
                  cfg.barColor
                )}
              />
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
