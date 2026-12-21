"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Coffee, Sparkles, Star } from "lucide-react";
import {
  APP_NAME,
  APP_SUBTAGLINE,
  APP_TAGLINE,
  BRANDS,
} from "@/lib/constants";
import { useUIStore } from "@/store/useUIStore";
import { useMounted } from "@/hooks/useMounted";
import { SwipeActionButton } from "@/components/ui/SwipeActionButton";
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
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] overflow-y-auto bg-cream"
        >
          <AnimatePresence mode="wait">
            {step === 0 ? (
              /* STEP 1: Full-Bleed Editorial Hero (Inspired by Brewly + Image 1) */
              <motion.div
                key="hero-step"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.32 }}
                className="relative min-h-[100dvh] w-full flex flex-col justify-between overflow-hidden"
              >
                {/* Full-bleed atmospheric coffee image on bottom/right */}
                <div className="pointer-events-none absolute inset-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=1200&q=85"
                    alt="Iced latte premium"
                    className="h-full w-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-cream via-cream/90 via-35% to-cream/15" />
                  <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-cream via-cream/85 to-transparent" />
                </div>

                {/* Top Bar */}
                <div className="relative z-10 mx-auto w-full max-w-lg px-6 pt-8 safe-top flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="h-10 w-10 rounded-full bg-espresso text-gold-light flex items-center justify-center shadow-sm">
                      <Coffee className="h-5 w-5" strokeWidth={2} />
                    </span>
                    <div>
                      <p className="font-serif text-[18px] font-bold text-ink leading-none">
                        {APP_NAME}
                      </p>
                      <p className="text-[10.5px] uppercase tracking-[0.12em] text-roast font-semibold mt-0.5">
                        {APP_TAGLINE}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelect("All")}
                    className="rounded-full bg-white/80 backdrop-blur-md border border-ink/[0.08] px-4 py-1.5 text-[12.5px] font-semibold text-ink-secondary hover:text-ink transition-colors"
                  >
                    Lewati
                  </button>
                </div>

                {/* Editorial Headline */}
                <div className="relative z-10 mx-auto w-full max-w-lg px-6 mt-8 mb-auto">
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.08, duration: 0.5 }}
                  >
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-espresso/10 text-espresso px-3 py-1 text-[11px] font-semibold tracking-wide mb-4">
                      <Sparkles className="h-3 w-3" />
                      4 Brand Kopi Populer
                    </span>
                    <h1 className="font-serif text-[40px] sm:text-[50px] font-bold leading-[1.06] tracking-tight text-ink">
                      Kopi Favorit,{" "}
                      <span className="italic text-roast block">
                        Tanpa Antre.
                      </span>
                    </h1>
                    <p className="mt-4 text-[15px] text-ink-secondary max-w-sm leading-relaxed">
                      {APP_SUBTAGLINE}. Pesan Fore, Kopi Kenangan, Janji Jiwa,
                      dan Tomoro Coffee dalam hitungan detik.
                    </p>
                  </motion.div>
                </div>

                {/* Bottom Action */}
                <div className="relative z-10 mx-auto w-full max-w-lg px-6 pb-8 safe-bottom space-y-5">
                  <SwipeActionButton
                    label="Mulai Pesan Sekarang"
                    variant="espresso"
                    onAction={() => setStep(1)}
                  />

                  <div className="flex items-center justify-center gap-2">
                    <span className="h-2 w-7 rounded-full bg-espresso transition-all" />
                    <span className="h-2 w-2 rounded-full bg-espresso/25 transition-all" />
                  </div>
                </div>
              </motion.div>
            ) : (
              /* STEP 2: Brand Selection with Brand-Tinted Cards */
              <motion.div
                key="brand-step"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.32 }}
                className="relative min-h-[100dvh] mx-auto max-w-xl px-5 py-8 sm:py-12 flex flex-col justify-between safe-top safe-bottom"
              >
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(0)}
                    className="rounded-full bg-white border border-ink/[0.08] px-4 py-1.5 text-[12.5px] font-semibold text-ink-secondary hover:text-ink"
                  >
                    Kembali
                  </button>
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-espresso/25" />
                    <span className="h-2 w-7 rounded-full bg-espresso" />
                  </div>
                </div>

                <div className="my-6">
                  <h2 className="font-serif text-[32px] sm:text-[38px] font-bold text-ink leading-[1.12]">
                    Pilih Brand{" "}
                    <span className="italic text-roast">Favoritmu</span>
                  </h2>
                  <p className="mt-2 text-[14px] text-ink-secondary leading-relaxed">
                    Kami akan memprioritaskan menu dari pilihanmu. Kamu tetap
                    bisa menjelajahi semua brand kapan saja.
                  </p>

                  <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {BRANDS.map((brand, idx) => {
                      const isSelected = preferredBrand === brand.name;
                      return (
                        <motion.button
                          key={brand.name}
                          type="button"
                          onClick={() => handleSelect(brand.name)}
                          initial={{ opacity: 0, y: 16 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.05, duration: 0.35 }}
                          whileHover={{ y: -3 }}
                          whileTap={{ scale: 0.97 }}
                          style={{
                            backgroundColor: brand.tintBg,
                            borderColor: isSelected
                              ? brand.accentHex
                              : brand.tintBorder,
                          }}
                          className={cn(
                            "group relative text-left rounded-[24px] p-5 border-2 transition-all shadow-soft overflow-hidden"
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              style={{
                                backgroundColor: brand.tintBadgeBg,
                                color: brand.tintBadgeText,
                              }}
                              className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold"
                            >
                              <Star className="h-2.5 w-2.5 fill-current" />
                              {brand.rating}
                            </span>

                            {isSelected ? (
                              <span
                                style={{ backgroundColor: brand.accentHex }}
                                className="h-7 w-7 rounded-full text-white flex items-center justify-center"
                              >
                                <Check className="h-4 w-4" strokeWidth={2.6} />
                              </span>
                            ) : (
                              <span className="h-7 w-7 rounded-full bg-white/80 text-ink flex items-center justify-center group-hover:translate-x-0.5 transition-transform">
                                <ArrowRight className="h-3.5 w-3.5" />
                              </span>
                            )}
                          </div>

                          <p className="mt-4 font-serif text-[22px] font-bold text-ink leading-tight">
                            {brand.name}
                          </p>
                          <p className="mt-1 text-[12px] text-ink-secondary leading-relaxed">
                            {brand.tagline}
                          </p>
                          <p
                            style={{ color: brand.accentHex }}
                            className="mt-3 text-[11px] font-bold tracking-wide"
                          >
                            {brand.signature}
                          </p>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => handleSelect("All")}
                    className="w-full h-14 rounded-full bg-obsidian text-cream-50 text-[14.5px] font-semibold shadow-dock hover:bg-espresso transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <span>Tampilkan Semua Brand</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
