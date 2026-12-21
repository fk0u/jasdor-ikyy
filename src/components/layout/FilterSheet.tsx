"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDownWideNarrow,
  Check,
  RotateCcw,
  Sparkles,
  Tag,
  X,
} from "lucide-react";
import { useUIStore, type SortOption } from "@/store/useUIStore";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const SORT_OPTIONS: { value: SortOption; label: string; desc: string }[] = [
  { value: "popular", label: "Paling Rekomendasi", desc: "Urutan pilihan Kak Ikyy" },
  { value: "discount", label: "Diskon Terbesar", desc: "Paling hemat hari ini" },
  { value: "price-asc", label: "Harga Terendah", desc: "Mulai dari yang terjangkau" },
  { value: "price-desc", label: "Harga Tertinggi", desc: "Signature & seri premium" },
];

export function FilterSheet() {
  const isOpen = useUIStore((s) => s.isFilterSheetOpen);
  const setOpen = useUIStore((s) => s.setFilterSheetOpen);
  const sortBy = useUIStore((s) => s.sortBy);
  const setSortBy = useUIStore((s) => s.setSortBy);
  const promoOnly = useUIStore((s) => s.promoOnly);
  const setPromoOnly = useUIStore((s) => s.setPromoOnly);
  const newOnly = useUIStore((s) => s.newOnly);
  const setNewOnly = useUIStore((s) => s.setNewOnly);
  const resetAdvanced = useUIStore((s) => s.resetAdvancedFilters);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filter dan urutkan menu"
          className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
          />
          <motion.div
            initial={{ y: "100%", opacity: 0.92 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0.85 }}
            transition={{ type: "spring", stiffness: 380, damping: 34 }}
            className="relative w-full sm:max-w-md rounded-t-[30px] sm:rounded-[28px] bg-canvas-elevated border border-line-strong shadow-dock overflow-hidden"
          >
            <div className="sm:hidden mx-auto mt-3 w-10 h-1 rounded-full bg-ink/15" />

            <div className="px-phi-3 pt-phi-3 pb-phi-2 flex items-center justify-between border-b border-line">
              <div className="flex items-center gap-2">
                <ArrowDownWideNarrow className="h-4.5 w-4.5 text-sage" />
                <h2 className="text-[19px] font-bold tracking-[-0.02em] text-ink">
                  Filter &amp; Urutkan
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Tutup"
                className="h-9 w-9 rounded-full bg-canvas-subtle border border-line flex items-center justify-center text-ink-secondary hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-phi-3 space-y-phi-3 safe-bottom">
              {/* Quick Toggles */}
              <div className="space-y-2.5">
                <p className="font-mono text-[10.5px] font-semibold text-ink-tertiary uppercase tracking-[0.12em]">
                  Saring Cepat
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPromoOnly(!promoOnly)}
                    className={cn(
                      "rounded-[16px] p-3.5 border text-left transition-colors flex items-center gap-2.5",
                      promoOnly
                        ? "bg-roast text-canvas border-roast"
                        : "bg-canvas-subtle text-ink border-line hover:border-line-strong"
                    )}
                  >
                    <Tag className="h-4 w-4 shrink-0" />
                    <span className="text-[13px] font-semibold">
                      Sedang Promo
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setNewOnly(!newOnly)}
                    className={cn(
                      "rounded-[16px] p-3.5 border text-left transition-colors flex items-center gap-2.5",
                      newOnly
                        ? "bg-sage text-canvas border-sage"
                        : "bg-canvas-subtle text-ink border-line hover:border-line-strong"
                    )}
                  >
                    <Sparkles className="h-4 w-4 shrink-0" />
                    <span className="text-[13px] font-semibold">Menu Baru</span>
                  </button>
                </div>
              </div>

              {/* Sort Options */}
              <div className="space-y-2.5">
                <p className="font-mono text-[10.5px] font-semibold text-ink-tertiary uppercase tracking-[0.12em]">
                  Urutkan Berdasarkan
                </p>
                <div className="space-y-2">
                  {SORT_OPTIONS.map((opt) => {
                    const active = sortBy === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setSortBy(opt.value)}
                        className={cn(
                          "w-full rounded-[16px] px-4 py-3 border flex items-center justify-between transition-colors text-left",
                          active
                            ? "bg-sage/12 border-sage/45 text-ink"
                            : "bg-canvas-subtle border-line text-ink hover:border-line-strong"
                        )}
                      >
                        <div>
                          <p className="text-[13.5px] font-semibold">
                            {opt.label}
                          </p>
                          <p className="text-[11.5px] text-ink-secondary">
                            {opt.desc}
                          </p>
                        </div>
                        {active && (
                          <span className="h-6 w-6 rounded-full bg-sage text-canvas flex items-center justify-center shrink-0">
                            <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-2.5 pt-1">
                <Button
                  type="button"
                  variant="secondary"
                  className="flex-1"
                  onClick={resetAdvanced}
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>Reset</span>
                </Button>
                <Button
                  type="button"
                  className="flex-[1.6]"
                  onClick={() => setOpen(false)}
                >
                  <span>Terapkan</span>
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
