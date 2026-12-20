"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Download, Smartphone, X } from "lucide-react";
import { usePWAInstall } from "@/hooks/usePWAInstall";
import { useUIStore } from "@/store/useUIStore";
import { Button } from "@/components/ui/Button";

export function PWAInstallBanner() {
  const { canShowBanner, promptInstall, dismiss } = usePWAInstall();
  const addToast = useUIStore((s) => s.addToast);

  const handleInstall = async () => {
    const accepted = await promptInstall();
    if (accepted) {
      addToast({
        title: "IKYY JASDOR terpasang",
        description: "Buka langsung dari layar utama seperti aplikasi native.",
        variant: "gold",
      });
    }
  };

  return (
    <AnimatePresence>
      {canShowBanner && (
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.25 }}
          className="mb-4 rounded-[18px] glass-surface border border-gold/25 p-3.5 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 rounded-[12px] bg-gold/15 border border-gold/30 flex items-center justify-center shrink-0">
              <Smartphone className="h-5 w-5 text-gold-light" />
            </div>
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-ink truncate">
                Install Aplikasi IKYY JASDOR
              </p>
              <p className="text-[11px] text-ink-secondary truncate">
                Akses lebih cepat langsung dari home screen
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <Button size="sm" onClick={handleInstall}>
              <Download className="h-3.5 w-3.5" />
              <span>Install</span>
            </Button>
            <button
              type="button"
              onClick={dismiss}
              aria-label="Tutup banner install"
              className="p-1.5 rounded-lg text-ink-tertiary hover:text-ink transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
