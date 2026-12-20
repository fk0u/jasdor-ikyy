"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import {
  Check,
  Flame,
  Minus,
  Plus,
  Snowflake,
  Sparkles,
  X,
} from "lucide-react";
import type {
  IceLevelOption,
  SizeOption,
  SugarLevelOption,
  TemperatureOption,
} from "@/types";
import {
  DEFAULT_LARGE_PRICE_DELTA,
  FALLBACK_COFFEE_IMAGE,
  ICE_LEVEL_OPTIONS,
  SUGAR_LEVEL_OPTIONS,
} from "@/lib/constants";
import { calcDiscountPercent, calcProductUnitPrices, formatRupiah } from "@/lib/format";
import { useUIStore } from "@/store/useUIStore";
import { useCartStore } from "@/store/useCartStore";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";

export function ProductSheet() {
  const product = useUIStore((s) => s.activeProduct);
  const closeSheet = useUIStore((s) => s.closeProductSheet);
  const addToast = useUIStore((s) => s.addToast);
  const addItem = useCartStore((s) => s.addItem);

  const [size, setSize] = useState<SizeOption>("Regular");
  const [temperature, setTemperature] = useState<TemperatureOption>("Ice");
  const [iceLevel, setIceLevel] = useState<IceLevelOption>("Normal");
  const [sugarLevel, setSugarLevel] = useState<SugarLevelOption>("Normal");
  const [qty, setQty] = useState(1);
  const [imgSrc, setImgSrc] = useState(FALLBACK_COFFEE_IMAGE);

  useEffect(() => {
    if (!product) return;
    setSize(product.availableSizes[0] ?? "Regular");
    setTemperature(product.hasTemperature ? "Ice" : "Ice");
    setIceLevel("Normal");
    setSugarLevel("Normal");
    setQty(1);
    setImgSrc(product.image);
  }, [product]);

  // Lock background scroll & support Escape key
  useEffect(() => {
    if (!product) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeSheet();
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [product, closeSheet]);

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (info.offset.y > 110 || info.velocity.y > 500) {
      closeSheet();
    }
  };

  const handleAdd = () => {
    if (!product) return;
    addItem(
      product,
      {
        size,
        temperature: product.hasTemperature ? temperature : undefined,
        iceLevel:
          product.hasTemperature && temperature === "Ice"
            ? iceLevel
            : undefined,
        sugarLevel: product.hasSugarLevel === false ? undefined : sugarLevel,
      },
      qty
    );

    const summaryParts = [
      `${qty}x`,
      size,
      product.hasTemperature ? temperature : null,
      product.hasSugarLevel === false ? null : sugarLevel,
    ].filter(Boolean);

    addToast({
      title: `Ditambahkan: ${product.name}`,
      description: summaryParts.join(" · "),
      variant: "gold",
    });

    closeSheet();
  };

  const largeDelta = product?.largePriceDelta ?? DEFAULT_LARGE_PRICE_DELTA;
  const pricing = product
    ? calcProductUnitPrices(product, size)
    : { normalPrice: 0, effectivePrice: 0, hasPromo: false };
  const totalUnitSavings = Math.max(
    0,
    pricing.normalPrice - pricing.effectivePrice
  );
  const discountPct = pricing.hasPromo
    ? calcDiscountPercent(pricing.normalPrice, pricing.effectivePrice)
    : 0;
  const showIceSection = Boolean(product?.hasTemperature && temperature === "Ice");
  const showSugarSection = product ? product.hasSugarLevel !== false : false;

  return (
    <AnimatePresence>
      {product && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Kustomisasi ${product.name}`}
          className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            onClick={closeSheet}
            className="absolute inset-0 bg-black/75 backdrop-blur-md"
          />

          {/* Sheet / Modal */}
          <motion.div
            initial={{ y: "100%", opacity: 0.8 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0.6 }}
            transition={{ type: "spring", stiffness: 360, damping: 34 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.45 }}
            onDragEnd={handleDragEnd}
            className="relative w-full sm:max-w-lg max-h-[92dvh] flex flex-col rounded-t-[28px] sm:rounded-[26px] bg-obsidian-850 border-t sm:border border-white/[0.1] shadow-elevated overflow-hidden"
          >
            {/* Drag handle (mobile) */}
            <div className="sm:hidden absolute top-2.5 left-1/2 -translate-x-1/2 z-20 w-10 h-1 rounded-full bg-white/35" />

            {/* Close Button */}
            <button
              type="button"
              onClick={closeSheet}
              aria-label="Tutup kustomisasi"
              className="absolute top-3.5 right-3.5 z-20 h-9 w-9 rounded-full bg-black/55 backdrop-blur-md border border-white/15 flex items-center justify-center text-ink hover:bg-black/80 transition-colors"
            >
              <X className="h-4.5 w-4.5" />
            </button>

            {/* Scrollable Content */}
            <div className="overflow-y-auto flex-1 overscroll-contain">
              {/* Hero Image */}
              <div className="relative h-60 sm:h-64 w-full bg-obsidian-800">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imgSrc}
                  alt={product.name}
                  onError={() => {
                    if (imgSrc !== FALLBACK_COFFEE_IMAGE) {
                      setImgSrc(FALLBACK_COFFEE_IMAGE);
                    }
                  }}
                  className="h-full w-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian-850 via-obsidian-850/20 to-black/25" />

                <div className="absolute bottom-3 left-5 flex flex-wrap items-center gap-1.5">
                  <Badge variant="gold">{product.brand}</Badge>
                  {discountPct > 0 && (
                    <Badge variant="promo">Hemat {discountPct}%</Badge>
                  )}
                  {product.isNew && (
                    <Badge variant="new">
                      <Sparkles className="h-2.5 w-2.5" />
                      New
                    </Badge>
                  )}
                </div>
              </div>

              <div className="px-5 pt-4 pb-6 space-y-6">
                {/* Title & Description */}
                <div>
                  <h2 className="font-serif text-[26px] font-semibold leading-tight text-ink">
                    {product.name}
                  </h2>
                  {product.description && (
                    <p className="mt-1.5 text-[13.5px] text-ink-secondary leading-relaxed">
                      {product.description}
                    </p>
                  )}
                  <div className="mt-3 flex items-baseline gap-2.5">
                    <span className="text-[22px] font-bold text-gold-light">
                      {formatRupiah(pricing.effectivePrice)}
                    </span>
                    {pricing.hasPromo && (
                      <>
                        <span className="text-[14px] text-ink-tertiary line-through">
                          {formatRupiah(pricing.normalPrice)}
                        </span>
                        <span className="text-[12px] font-medium text-success">
                          Hemat {formatRupiah(totalUnitSavings)}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="h-px bg-white/[0.07]" />

                {/* Size Selector */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <p className="text-[13px] font-semibold text-ink">
                      Ukuran Cup
                    </p>
                    <span className="text-[11px] text-ink-tertiary">Wajib</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {product.availableSizes.map((opt) => {
                      const active = size === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setSize(opt)}
                          className={cn(
                            "relative h-12 rounded-[14px] border px-4 flex items-center justify-between text-[14px] font-medium transition-all",
                            active
                              ? "bg-gold/14 border-gold/60 text-gold-light shadow-gold-sm"
                              : "bg-obsidian-800 border-white/[0.08] text-ink-secondary hover:text-ink"
                          )}
                        >
                          <span className="flex items-center gap-2">
                            {active && <Check className="h-4 w-4 shrink-0" />}
                            {opt}
                          </span>
                          <span className="text-[12px] text-ink-tertiary">
                            {opt === "Large" && largeDelta > 0
                              ? `+${formatRupiah(largeDelta)}`
                              : "Standar"}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Temperature Selector */}
                {product.hasTemperature && (
                  <div className="space-y-2.5">
                    <p className="text-[13px] font-semibold text-ink">
                      Temperatur
                    </p>
                    <div className="grid grid-cols-2 gap-2.5">
                      {(["Ice", "Hot"] as TemperatureOption[]).map((opt) => {
                        const active = temperature === opt;
                        const Icon = opt === "Ice" ? Snowflake : Flame;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setTemperature(opt)}
                            className={cn(
                              "h-12 rounded-[14px] border px-4 flex items-center justify-center gap-2 text-[14px] font-medium transition-all",
                              active
                                ? "bg-gold/14 border-gold/60 text-gold-light shadow-gold-sm"
                                : "bg-obsidian-800 border-white/[0.08] text-ink-secondary hover:text-ink"
                            )}
                          >
                            <Icon className="h-4 w-4" />
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Ice Level (Only when Ice) */}
                <AnimatePresence initial={false}>
                  {showIceSection && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="space-y-2.5">
                        <p className="text-[13px] font-semibold text-ink">
                          Level Es
                        </p>
                        <div className="grid grid-cols-3 gap-2">
                          {ICE_LEVEL_OPTIONS.map((opt) => {
                            const active = iceLevel === opt;
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => setIceLevel(opt)}
                                className={cn(
                                  "h-11 rounded-[13px] border text-[13px] font-medium transition-all",
                                  active
                                    ? "bg-gold/14 border-gold/60 text-gold-light"
                                    : "bg-obsidian-800 border-white/[0.08] text-ink-secondary hover:text-ink"
                                )}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Sugar Level */}
                {showSugarSection && (
                  <div className="space-y-2.5">
                    <p className="text-[13px] font-semibold text-ink">
                      Level Gula
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {SUGAR_LEVEL_OPTIONS.map((opt) => {
                        const active = sugarLevel === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setSugarLevel(opt)}
                            className={cn(
                              "h-11 rounded-[13px] border px-2 text-[12.5px] font-medium transition-all whitespace-nowrap",
                              active
                                ? "bg-gold/14 border-gold/60 text-gold-light"
                                : "bg-obsidian-800 border-white/[0.08] text-ink-secondary hover:text-ink"
                            )}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Sticky Footer Actions */}
            <div className="border-t border-white/[0.08] bg-obsidian-900/95 backdrop-blur-xl px-5 py-4 safe-bottom flex items-center gap-3">
              {/* Qty Stepper */}
              <div className="h-12 rounded-[14px] bg-obsidian-800 border border-white/[0.1] px-1.5 flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Kurangi jumlah"
                  disabled={qty <= 1}
                  className="h-9 w-9 rounded-[10px] flex items-center justify-center text-ink hover:bg-white/[0.08] disabled:opacity-35 transition-colors"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-6 text-center text-[15px] font-bold text-ink tabular-nums">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(99, q + 1))}
                  aria-label="Tambah jumlah"
                  className="h-9 w-9 rounded-[10px] flex items-center justify-center text-ink hover:bg-white/[0.08] transition-colors"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              {/* Add to Order Button */}
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={handleAdd}
                className="flex-1 h-12 rounded-[14px] bg-gold-gradient text-obsidian-950 font-semibold text-[14px] px-4 shadow-gold-sm hover:brightness-105 transition-all flex items-center justify-between gap-2"
              >
                <span className="truncate">Tambah ke Pesanan</span>
                <span className="font-bold tabular-nums shrink-0">
                  {formatRupiah(pricing.effectivePrice * qty)}
                </span>
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
