"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowDownWideNarrow, Check, RotateCcw, Sparkles, Tag, X } from "lucide-react";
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
            className="absolute inset-0 bg-obsidian/55 backdrop-blur-sm"
          />
          <motion.div
            initial={{ y: "100%", opacity: 0.9 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0.8 }}
            transition={{ type: "spring", stiffness: 360, damping: 32 }}
            className="relative w-full sm:max-w-md rounded-t-[32px] sm:rounded-[28px] bg-cream-50 shadow-dock overflow-hidden"
          >
            <div className="sm:hidden mx-auto mt-3 w-11 h-1 rounded-full bg-ink/15" />

            <div className="px-6 pt-4 pb-3 flex items-center justify-between border-b border-ink/[0.06]">
              <div className="flex items-center gap-2">
                <ArrowDownWideNarrow className="h-5 w-5 text-espresso" />
                <h2 className="font-serif text-[22px] font-semibold text-ink">
                  Filter & Urutkan
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Tutup"
                className="h-9 w-9 rounded-full bg-cream-200 flex items-center justify-center text-ink-secondary hover:text-ink"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            <div className="p-6 space-y-6 safe-bottom">
              {/* Quick Toggles */}
              <div className="space-y-2.5">
                <p className="text-[12.5px] font-semibold text-ink-secondary uppercase tracking-wider">
                  Saring Cepat
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPromoOnly(!promoOnly)}
                    className={cn(
                      "rounded-[18px] p-3.5 border text-left transition-all flex items-center gap-2.5",
                      promoOnly
                        ? "bg-roast text-white border-roast shadow-soft"
                        : "bg-white text-ink border-ink/[0.08]"
                    )}
                  >
                    <Tag className="h-4 w-4 shrink-0" />
                    <span className="text-[13px] font-semibold">Sedang Promo</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setNewOnly(!newOnly)}
                    className={cn(
                      "rounded-[18px] p-3.5 border text-left transition-all flex items-center gap-2.5",
                      newOnly
                        ? "bg-espresso text-white border-espresso shadow-soft"
                        : "bg-white text-ink border-ink/[0.08]"
                    )}
                  >
                    <Sparkles className="h-4 w-4 shrink-0" />
                    <span className="text-[13px] font-semibold">Menu Baru</span>
                  </button>
                </div>
              </div>

              {/* Sort Options */}
              <div className="space-y-2.5">
                <p className="text-[12.5px] font-semibold text-ink-secondary uppercase tracking-wider">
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
                          "w-full rounded-[16px] px-4 py-3 border flex items-center justify-between transition-all text-left",
                          active
                            ? "bg-espresso-soft border-espresso/40 text-espresso"
                            : "bg-white border-ink/[0.07] text-ink hover:border-espresso/25"
                        )}
                      >
                        <div>
                          <p className="text-[13.5px] font-semibold">{opt.label}</p>
                          <p className="text-[11.5px] text-ink-secondary">{opt.desc}</p>
                        </div>
                        {active && (
                          <span className="h-6 w-6 rounded-full bg-espresso text-white flex items-center justify-center shrink-0">
                            <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-2.5 pt-2">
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
