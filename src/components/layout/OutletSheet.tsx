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

  const handleChoose = (outlet: string) => {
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
    if (cleaned.length < 3) return;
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
            className="absolute inset-0 bg-obsidian/55 backdrop-blur-sm"
          />
          <motion.div
            initial={{ y: "100%", opacity: 0.9 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0.8 }}
            transition={{ type: "spring", stiffness: 360, damping: 32 }}
            className="relative w-full sm:max-w-md max-h-[85dvh] flex flex-col rounded-t-[32px] sm:rounded-[28px] bg-cream-50 shadow-dock overflow-hidden"
          >
            <div className="sm:hidden mx-auto mt-3 w-11 h-1 rounded-full bg-ink/15" />

            <div className="px-6 pt-4 pb-3 flex items-center justify-between border-b border-ink/[0.06]">
              <div>
                <h2 className="font-serif text-[22px] font-semibold text-ink">
                  Pilih Outlet
                </h2>
                <p className="text-[12px] text-ink-secondary">
                  Cabang favorit untuk order kopi hari ini
                </p>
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

            <div className="p-5 overflow-y-auto space-y-4 safe-bottom">
              <form onSubmit={handleCustomSubmit} className="flex gap-2">
                <Input
                  placeholder="Ketik outlet lain..."
                  value={customOutlet}
                  onChange={(e) => setCustomOutlet(e.target.value)}
                  className="h-11"
                />
                <Button type="submit" size="icon" className="h-11 w-11 shrink-0">
                  <Plus className="h-4.5 w-4.5" />
                </Button>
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
                        "w-full rounded-[18px] px-4 py-3.5 border flex items-center justify-between gap-3 text-left transition-all",
                        active
                          ? "bg-espresso text-cream-50 border-espresso shadow-pill"
                          : "bg-white text-ink border-ink/[0.07] hover:border-espresso/30"
                      )}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span
                          className={cn(
                            "h-8 w-8 rounded-full flex items-center justify-center shrink-0",
                            active ? "bg-white/15" : "bg-cream-200 text-roast"
                          )}
                        >
                          <MapPin className="h-4 w-4" />
                        </span>
                        <span className="text-[13.5px] font-semibold truncate">
                          {outlet}
                        </span>
                      </span>
                      {active && <Check className="h-4 w-4 text-gold-light shrink-0" />}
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
