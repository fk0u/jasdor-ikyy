"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, MapPin, Plus, X } from "lucide-react";
import { POPULAR_OUTLETS } from "@/lib/constants";
import { useUIStore } from "@/store/useUIStore";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export function OutletSheet() {
  const isOpen = useUIStore((s) => s.isOutletSheetOpen);
  const selectedOutlet = useUIStore((s) => s.selectedOutlet);
  const setSelectedOutlet = useUIStore((s) => s.setSelectedOutlet);
  const setOpen = useUIStore((s) => s.setOutletSheetOpen);
  const addToast = useUIStore((s) => s.addToast);

  const [customOutlet, setCustomOutlet] = useState("");
  const [outletError, setOutletError] = useState<string | null>(null);

  const handleChoose = (outlet: string) => {
    setOutletError(null);
    setSelectedOutlet(outlet);
    addToast({
      title: "Outlet diperbarui",
      description: outlet,
      variant: "success",
    });
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = customOutlet.trim();
    if (cleaned.length < 3) {
      setOutletError("Nama outlet minimal 3 karakter.");
      addToast({
        title: "Nama outlet terlalu pendek",
        description: "Masukkan minimal 3 karakter nama cabang/outlet.",
        variant: "error",
      });
      return;
    }
    handleChoose(cleaned);
    setCustomOutlet("");
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pilih outlet tujuan"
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
            className="relative w-full sm:max-w-md max-h-[85dvh] flex flex-col rounded-t-[30px] sm:rounded-[28px] bg-canvas-elevated border border-line-strong shadow-dock overflow-hidden"
          >
            <div className="sm:hidden mx-auto mt-3 w-10 h-1 rounded-full bg-ink/15" />

            <div className="px-phi-3 pt-phi-3 pb-phi-2 flex items-center justify-between border-b border-line">
              <div>
                <h2 className="text-[19px] font-bold tracking-[-0.02em] text-ink">
                  Pilih Outlet
                </h2>
                <p className="text-[12px] text-ink-secondary">
                  Cabang tujuan untuk order kopi hari ini
                </p>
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

            <div className="p-phi-3 overflow-y-auto space-y-phi-3 safe-bottom">
              <form onSubmit={handleCustomSubmit} className="space-y-1.5">
                <div className="flex gap-2">
                  <Input
                    placeholder="Ketik outlet lain..."
                    value={customOutlet}
                    error={outletError ?? undefined}
                    onChange={(e) => {
                      setCustomOutlet(e.target.value);
                      if (outletError) setOutletError(null);
                    }}
                    className="h-11"
                  />
                  <Button type="submit" size="icon" className="h-11 w-11 shrink-0">
                    <Plus className="h-4.5 w-4.5" />
                  </Button>
                </div>
                {outletError && (
                  <p className="text-[12px] text-danger pl-1">{outletError}</p>
                )}
              </form>

              <div className="space-y-2">
                {POPULAR_OUTLETS.map((outlet) => {
                  const active = selectedOutlet === outlet;
                  return (
                    <button
                      key={outlet}
                      type="button"
                      onClick={() => handleChoose(outlet)}
                      className={cn(
                        "w-full rounded-[16px] px-4 py-3 border flex items-center justify-between gap-3 text-left transition-colors",
                        active
                          ? "bg-sage text-canvas border-sage"
                          : "bg-canvas-subtle text-ink border-line hover:border-line-strong"
                      )}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span
                          className={cn(
                            "h-8 w-8 rounded-full flex items-center justify-center shrink-0",
                            active
                              ? "bg-canvas/15 text-canvas"
                              : "bg-canvas-elevated text-sage"
                          )}
                        >
                          <MapPin className="h-4 w-4" />
                        </span>
                        <span className="text-[13.5px] font-semibold truncate">
                          {outlet}
                        </span>
                      </span>
                      {active && (
                        <Check
                          className="h-4 w-4 text-canvas shrink-0"
                          strokeWidth={2.5}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
