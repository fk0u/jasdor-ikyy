"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Info, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "warning" | "info";
  isLoading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  isOpen,
  title,
  description,
  confirmLabel = "Konfirmasi",
  cancelLabel = "Batal",
  variant = "danger",
  isLoading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const Icon =
    variant === "danger"
      ? Trash2
      : variant === "warning"
        ? AlertTriangle
        : Info;

  const iconBg =
    variant === "danger"
      ? "bg-danger-soft text-danger"
      : variant === "warning"
        ? "bg-gold-soft text-[#7B590F]"
        : "bg-espresso-soft text-espresso";

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-label={title}
          className="fixed inset-0 z-[110] flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={isLoading ? undefined : onCancel}
            className="absolute inset-0 bg-obsidian/55 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 8 }}
            transition={{ type: "spring", stiffness: 440, damping: 32 }}
            className="relative w-full max-w-sm rounded-[28px] bg-white border border-ink/[0.08] p-6 shadow-dock text-center space-y-4"
          >
            <div
              className={cn(
                "mx-auto h-14 w-14 rounded-full flex items-center justify-center",
                iconBg
              )}
            >
              <Icon className="h-6 w-6" strokeWidth={2} />
            </div>

            <div className="space-y-1.5">
              <h3 className="font-serif text-[21px] font-bold text-ink leading-tight">
                {title}
              </h3>
              <p className="text-[13px] text-ink-secondary leading-relaxed">
                {description}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <Button
                type="button"
                variant="secondary"
                disabled={isLoading}
                onClick={onCancel}
              >
                {cancelLabel}
              </Button>
              <Button
                type="button"
                variant={variant === "danger" ? "danger" : "primary"}
                isLoading={isLoading}
                onClick={onConfirm}
                className={
                  variant === "danger"
                    ? "bg-danger text-white hover:bg-red-700 border-transparent"
                    : ""
                }
              >
                {confirmLabel}
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
