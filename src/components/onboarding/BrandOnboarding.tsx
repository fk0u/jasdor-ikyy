"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, X } from "lucide-react";
import { APP_NAME, BRANDS } from "@/lib/constants";
import { useUIStore } from "@/store/useUIStore";
import { useMounted } from "@/hooks/useMounted";
import { BrandLogo } from "@/components/ui/BrandLogo";
import type { BrandName } from "@/types";

/**
 * Sat-set 1-step brand picker pop-up modal:
 * 1 tap immediately opens that brand's menu with zero multi-step friction.
 */
export function BrandOnboarding() {
  const mounted = useMounted();
  const hasCompleted = useUIStore((s) => s.hasCompletedOnboarding);
  const completeOnboarding = useUIStore((s) => s.completeOnboarding);

  const isVisible = mounted && !hasCompleted;

  const handleSelect = (brand: BrandName | "All") => {
    completeOnboarding(brand);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pilih brand kopi"
          className="fixed inset-0 z-[100] flex items-center justify-center p-phi-3"
        >
          {/* Dimmed backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => handleSelect("All")}
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          />

          {/* Compact Centered Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-[460px] rounded-[24px] bg-canvas-elevated border border-line-strong shadow-dock p-phi-3 sm:p-phi-4 space-y-phi-3"
          >
            <button
              type="button"
              onClick={() => handleSelect("All")}
              aria-label="Tutup dan lihat semua brand"
              className="absolute top-phi-3 right-phi-3 h-8 w-8 rounded-full bg-canvas-subtle border border-line flex items-center justify-center text-ink-secondary hover:text-ink transition-colors"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="text-center space-y-1.5 pt-1">
              <div className="inline-flex items-center justify-center gap-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/icons/ikyy-logo.png"
                  alt={APP_NAME}
                  className="h-8 w-8 rounded-[10px] object-cover border border-line"
                />
                <span className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-sage">
                  {APP_NAME}
                </span>
              </div>
              <h1 className="text-[24px] sm:text-[26px] font-bold tracking-[-0.03em] text-ink leading-tight">
                Mau pesan dari brand apa?
              </h1>
              <p className="text-[13px] text-ink-secondary">
                Pilih brand untuk langsung lihat menu &amp; pesan cepat.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-phi-2">
              {BRANDS.map((brand) => (
                <button
                  key={brand.name}
                  type="button"
                  onClick={() => handleSelect(brand.name)}
                  className="group rounded-[18px] bg-canvas-subtle border border-line hover:border-sage/55 p-3.5 text-left flex flex-col justify-between gap-3 active:scale-[0.98] transition-all"
                >
                  <BrandLogo brand={brand.name} size="sm" />
                  <div>
                    <p className="text-[14.5px] font-bold tracking-[-0.015em] text-ink leading-tight">
                      {brand.name}
                    </p>
                    <span className="mt-1 inline-flex items-center gap-1 text-[11.5px] font-medium text-ink-secondary group-hover:text-sage transition-colors">
                      Lihat menu
                      <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </div>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => handleSelect("All")}
              className="w-full h-10 rounded-full bg-canvas-subtle border border-line hover:border-line-strong text-[12.5px] font-semibold text-ink-secondary hover:text-ink transition-colors"
            >
              Tampilkan Semua Brand
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
