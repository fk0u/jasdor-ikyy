"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Coffee, Sparkles } from "lucide-react";
import {
  APP_NAME,
  APP_SUBTAGLINE,
  APP_TAGLINE,
  BRANDS,
} from "@/lib/constants";
import { useUIStore } from "@/store/useUIStore";
import { useMounted } from "@/hooks/useMounted";
import type { BrandName } from "@/types";
import { cn } from "@/lib/utils";

export function BrandOnboarding() {
  const mounted = useMounted();
  const hasCompleted = useUIStore((s) => s.hasCompletedOnboarding);
  const preferredBrand = useUIStore((s) => s.preferredBrand);
  const completeOnboarding = useUIStore((s) => s.completeOnboarding);

  const isVisible = mounted && !hasCompleted;

  const handleSelect = (brand: BrandName | "All") => {
    completeOnboarding(brand);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Pilih Brand Kopi Favorit"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[80] overflow-y-auto bg-obsidian-950/95 backdrop-blur-2xl"
        >
          <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(600px_circle_at_50%_0%,rgba(212,175,55,0.16),transparent_60%)]" />

          <div className="relative min-h-[100dvh] mx-auto max-w-xl px-5 py-10 sm:py-14 flex flex-col justify-between safe-top safe-bottom">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.06, duration: 0.45 }}
              className="text-center"
            >
              <div className="mx-auto mb-5 h-16 w-16 rounded-[20px] bg-obsidian-800/90 border border-gold/40 flex items-center justify-center shadow-gold">
                <Coffee className="h-8 w-8 text-gold-light" strokeWidth={1.7} />
              </div>

              <div className="inline-flex items-center gap-1.5 rounded-full bg-gold/12 border border-gold/30 px-3 py-1 text-[11px] font-medium text-gold-light tracking-wider uppercase mb-4">
                <Sparkles className="h-3 w-3" />
                <span>{APP_TAGLINE}</span>
              </div>

              <h1 className="font-serif text-[34px] sm:text-[42px] font-semibold leading-[1.1] tracking-tight gold-text">
                {APP_NAME}
              </h1>
              <p className="mt-2.5 text-[14px] sm:text-[15px] text-ink-secondary max-w-sm mx-auto leading-relaxed">
                {APP_SUBTAGLINE}. Pilih brand favoritmu untuk pengalaman menu
                yang lebih fokus.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.14, duration: 0.5 }}
              className="my-8 grid grid-cols-1 sm:grid-cols-2 gap-3"
            >
              {BRANDS.map((brand, idx) => {
                const isSelected = preferredBrand === brand.name;
                return (
                  <motion.button
                    key={brand.name}
                    type="button"
                    onClick={() => handleSelect(brand.name)}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.16 + idx * 0.05, duration: 0.4 }}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    className={cn(
                      "group relative text-left rounded-[20px] p-4 border transition-all duration-200 overflow-hidden",
                      isSelected
                        ? "bg-obsidian-800 border-gold/60 shadow-gold-sm"
                        : "bg-obsidian-800/75 border-white/[0.08] hover:border-gold/40 hover:bg-obsidian-800"
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full mt-1.5 shrink-0"
                        style={{ backgroundColor: brand.accentHex }}
                      />
                      {isSelected ? (
                        <span className="h-6 w-6 rounded-full bg-gold-gradient text-obsidian-950 flex items-center justify-center shrink-0">
                          <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                        </span>
                      ) : (
                        <ArrowRight className="h-4 w-4 text-ink-tertiary group-hover:text-gold-light group-hover:translate-x-0.5 transition-all shrink-0" />
                      )}
                    </div>

                    <p className="mt-3 font-serif text-[20px] font-semibold text-ink leading-tight">
                      {brand.name}
                    </p>
                    <p className="mt-1 text-[12px] text-ink-secondary leading-relaxed">
                      {brand.tagline}
                    </p>
                    <p className="mt-2.5 text-[11px] font-medium text-gold/85 tracking-wide">
                      {brand.signature}
                    </p>
                  </motion.button>
                );
              })}
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.35 }}
              className="space-y-3 text-center"
            >
              <button
                type="button"
                onClick={() => handleSelect("All")}
                className="w-full h-12 rounded-[16px] bg-gold-gradient text-obsidian-950 text-[14px] font-semibold shadow-gold-sm hover:brightness-105 active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2"
              >
                <span>Jelajahi Semua Brand</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <p className="text-[11px] text-ink-tertiary">
                Preferensi tersimpan otomatis dan bisa diubah kapan saja.
              </p>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
