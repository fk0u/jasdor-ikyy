"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowUpRight, Check, Star } from "lucide-react";
import {
  APP_NAME,
  APP_SUBTAGLINE,
  APP_TAGLINE,
  BRANDS,
} from "@/lib/constants";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useUIStore } from "@/store/useUIStore";
import { useMounted } from "@/hooks/useMounted";
import type { BrandName } from "@/types";
import { cn } from "@/lib/utils";

export function BrandOnboarding() {
  const mounted = useMounted();
  const hasCompleted = useUIStore((s) => s.hasCompletedOnboarding);
  const preferredBrand = useUIStore((s) => s.preferredBrand);
  const completeOnboarding = useUIStore((s) => s.completeOnboarding);

  const [step, setStep] = useState<0 | 1>(0);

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
          aria-label="Selamat datang di IKYY JASDOR"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[100] overflow-y-auto bg-canvas text-ink"
        >
          <AnimatePresence mode="wait">
            {step === 0 ? (
              /* STEP 1: Moody Editorial Roastery Welcome (Inspired by Ref 2 Center) */
              <motion.div
                key="hero-step"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.24 }}
                className="relative min-h-[100dvh] w-full flex flex-col justify-between overflow-hidden"
              >
                {/* Moody Specialty Coffee Photography + Diagonal Blinds Shadow */}
                <div className="pointer-events-none absolute inset-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1400&q=85"
                    alt="Specialty coffee preparation"
                    className="h-full w-full object-cover object-center opacity-45 scale-105"
                  />
                  <div className="absolute inset-0 roastery-shadows opacity-55" />
                  <div className="absolute inset-0 bg-gradient-to-b from-canvas/80 via-canvas/45 to-canvas" />
                </div>

                {/* Top Minimal Bar — Golden Ratio Breathing Room */}
                <div className="relative z-10 mx-auto w-full max-w-lg px-phi-3 pt-phi-4 safe-top flex items-center justify-between">
                  <div>
                    <p className="text-[14px] font-bold tracking-[-0.02em] text-ink">
                      {APP_NAME}
                    </p>
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-sage/80 mt-0.5">
                      {APP_TAGLINE}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelect("All")}
                    className="rounded-full glass-pill px-4 py-1.5 text-[12px] font-medium text-ink-secondary hover:text-ink transition-colors"
                  >
                    Lewati
                  </button>
                </div>

                {/* Center-Bottom Editorial Copy (Ref 2 Typography) */}
                <div className="relative z-10 mx-auto w-full max-w-lg px-phi-3 mt-auto pb-phi-4 safe-bottom space-y-phi-3">
                  <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.06, duration: 0.35 }}
                    className="space-y-4"
                  >
                    <div className="inline-flex items-center gap-2 text-[12.5px] font-medium text-ink/90">
                      <span className="font-mono font-bold">4.9</span>
                      <Star className="h-3.5 w-3.5 fill-roast text-roast" />
                      <span className="text-ink-secondary">
                        4 Brand Kopi · Struk Asli Outlet
                      </span>
                    </div>

                    <h1 className="text-[42px] sm:text-[52px] font-bold leading-[1.02] tracking-[-0.04em] text-ink">
                      Dipesan segar,
                      <br />
                      tanpa antre.
                    </h1>

                    <p className="text-[14.5px] text-ink-secondary max-w-sm leading-relaxed">
                      {APP_SUBTAGLINE}. Fore, Kopi Kenangan, Janji Jiwa, dan
                      Tomoro Coffee dalam satu katalog bersih.
                    </p>
                  </motion.div>

                  <div className="flex items-center gap-3 pt-1">
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => setStep(1)}
                      className="flex-1 h-13 py-3.5 px-6 rounded-full bg-sage text-canvas text-[14.5px] font-semibold shadow-pill hover:bg-sage-hover transition-colors inline-flex items-center justify-center gap-2"
                    >
                      <span>Pilih Brand Favorit</span>
                      <ArrowUpRight className="h-4.5 w-4.5" strokeWidth={2.2} />
                    </motion.button>
                  </div>

                  <div className="flex items-center justify-center gap-2 pt-1">
                    <span className="h-1.5 w-7 rounded-full bg-sage" />
                    <span className="h-1.5 w-1.5 rounded-full bg-white/20" />
                  </div>
                </div>
              </motion.div>
            ) : (
              /* STEP 2: Minimalist Dark Specialty Brand Selector */
              <motion.div
                key="brand-step"
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.24 }}
                className="relative min-h-[100dvh] mx-auto max-w-xl px-phi-3 py-phi-4 sm:py-phi-5 flex flex-col justify-between safe-top safe-bottom"
              >
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(0)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-canvas-elevated border border-line px-3.5 py-1.5 text-[12.5px] font-medium text-ink-secondary hover:text-ink transition-colors"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Kembali</span>
                  </button>
                  <div className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-white/20" />
                    <span className="h-1.5 w-7 rounded-full bg-sage" />
                  </div>
                </div>

                <div className="my-6">
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-sage">
                    Personalisasi Katalog
                  </p>
                  <h2 className="mt-1.5 text-[32px] sm:text-[38px] font-bold text-ink leading-[1.08] tracking-[-0.035em]">
                    Pilih roaster &amp; kedai favoritmu
                  </h2>
                  <p className="mt-2 text-[13.5px] text-ink-secondary leading-relaxed">
                    Kami tampilkan menu pilihanmu terlebih dahulu. Bisa diganti
                    kapan saja.
                  </p>

                  <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {BRANDS.map((brand, idx) => {
                      const isSelected = preferredBrand === brand.name;
                      return (
                        <motion.button
                          key={brand.name}
                          type="button"
                          onClick={() => handleSelect(brand.name)}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.04, duration: 0.24 }}
                          whileTap={{ scale: 0.97 }}
                          className={cn(
                            "group card-lift text-left rounded-[22px] p-5 bg-canvas-elevated border transition-colors",
                            isSelected
                              ? "border-sage"
                              : "border-line hover:border-sage/40"
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <BrandLogo brand={brand.name} size="md" />

                            {isSelected ? (
                              <span className="h-8 w-8 rounded-full bg-sage text-canvas flex items-center justify-center shrink-0">
                                <Check className="h-4 w-4" strokeWidth={2.6} />
                              </span>
                            ) : (
                              <span className="h-8 w-8 rounded-full bg-canvas-subtle border border-line text-ink-secondary flex items-center justify-center shrink-0 group-hover:text-sage group-hover:border-sage/30 transition-colors">
                                <ArrowUpRight className="h-4 w-4" />
                              </span>
                            )}
                          </div>

                          <div className="mt-phi-3 flex items-center justify-between gap-2">
                            <p className="text-[19px] font-bold tracking-[-0.02em] text-ink leading-tight">
                              {brand.name}
                            </p>
                            <span
                              style={{ color: brand.accentHex }}
                              className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold shrink-0"
                            >
                              <Star className="h-3 w-3 fill-current" />
                              {brand.rating}
                            </span>
                          </div>
                          <p className="mt-1 text-[12px] text-ink-secondary leading-relaxed">
                            {brand.tagline}
                          </p>
                          <p className="mt-3 font-mono text-[10.5px] text-ink-tertiary">
                            {brand.signature}
                          </p>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => handleSelect("All")}
                    className="w-full h-13 py-3.5 rounded-full bg-sage text-canvas text-[14.5px] font-semibold shadow-pill hover:bg-sage-hover transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <span>Tampilkan Semua Brand</span>
                    <ArrowUpRight className="h-4.5 w-4.5" strokeWidth={2.2} />
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
