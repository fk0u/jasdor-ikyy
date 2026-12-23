"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  Flame,
  Heart,
  Minus,
  Plus,
  Share2,
  Snowflake,
  Sparkles,
  Star,
} from "lucide-react";
import type {
  BrandNotice,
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
  getBrandTheme,
  getProductRating,
  isCutoutImage,
} from "@/lib/constants";
import {
  calcDiscountPercent,
  calcProductUnitPrices,
  formatRupiah,
} from "@/lib/format";
import { useUIStore } from "@/store/useUIStore";
import { useCartStore } from "@/store/useCartStore";
import { useMounted } from "@/hooks/useMounted";
import { LazyImage } from "@/components/ui/LazyImage";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { BrandNoticeBanner } from "@/components/home/BrandNoticeBanner";
import { cn } from "@/lib/utils";

const SUGAR_SEGMENTS: Record<SugarLevelOption, number> = {
  "No Sugar": 1,
  "Less Sugar": 2,
  Normal: 4,
  Extra: 5,
};

export function ProductSheet({ notices = [] }: { notices?: BrandNotice[] }) {
  const mounted = useMounted();
  const product = useUIStore((s) => s.activeProduct);
  const closeSheet = useUIStore((s) => s.closeProductSheet);
  const addToast = useUIStore((s) => s.addToast);
  const favoriteIds = useUIStore((s) => s.favoriteIds);
  const toggleFavorite = useUIStore((s) => s.toggleFavorite);
  const addItem = useCartStore((s) => s.addItem);

  const [size, setSize] = useState<SizeOption>("Regular");
  const [temperature, setTemperature] = useState<TemperatureOption>("Ice");
  const [iceLevel, setIceLevel] = useState<IceLevelOption>("Normal");
  const [sugarLevel, setSugarLevel] = useState<SugarLevelOption>("Normal");
  const [qty, setQty] = useState(1);

  const availableSizes: SizeOption[] = product
    ? product.brand === "Tomoro Coffee"
      ? ["Regular"]
      : product.availableSizes
    : ["Regular"];

  useEffect(() => {
    if (!product) return;
    setSize(
      product.brand === "Tomoro Coffee"
        ? "Regular"
        : (product.availableSizes[0] ?? "Regular")
    );
    setTemperature(product.hasTemperature ? "Ice" : "Ice");
    setIceLevel("Normal");
    setSugarLevel("Normal");
    setQty(1);
  }, [product]);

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
    if (info.offset.y > 110 || info.velocity.y > 520) {
      closeSheet();
    }
  };

  const handleShare = async () => {
    if (!product) return;
    const shareText = `${product.name} (${product.brand}) — pesan cepat lewat IKYY JASDOR!`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: product.name,
          text: shareText,
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(
          `${shareText} ${window.location.href}`
        );
        addToast({
          title: "Link menu disalin",
          description: "Siap dibagikan ke teman ngopimu.",
          variant: "gold",
        });
      }
    } catch {
      // User dismissed share sheet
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
      title: `Masuk ke pesanan: ${product.name}`,
      description: summaryParts.join(" · "),
      variant: "success",
    });

    closeSheet();
  };

  const theme = product ? getBrandTheme(product.brand) : null;
  const rating = product ? getProductRating(product.id) : "4.9";
  const isFav = mounted && product ? favoriteIds.includes(product.id) : false;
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
  const showIceSection = Boolean(
    product?.hasTemperature && temperature === "Ice"
  );
  const showSugarSection = product ? product.hasSugarLevel !== false : false;
  const activeBrandNotice = product
    ? notices.find(
        (n) =>
          n.brand === product.brand &&
          n.isActive &&
          (n.title.trim() || n.message.trim())
      )
    : undefined;

  return (
    <AnimatePresence>
      {product && theme && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Detail ${product.name}`}
          className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeSheet}
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
          />

          {/* Sheet / Modal */}
          <motion.div
            initial={{ y: "100%", opacity: 0.94 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0.85 }}
            transition={{ type: "spring", stiffness: 380, damping: 34 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.35 }}
            onDragEnd={handleDragEnd}
            className="relative w-full sm:max-w-[480px] max-h-[94dvh] flex flex-col rounded-t-[32px] sm:rounded-[30px] bg-canvas-elevated border border-line-strong shadow-dock overflow-hidden"
          >
            {/* Floating Top Actions — Golden Ratio 21px Inset */}
            <div className="absolute top-phi-3 inset-x-phi-3 z-20 flex items-center justify-between">
              <button
                type="button"
                onClick={closeSheet}
                aria-label="Kembali"
                className="h-10 w-10 rounded-full glass-pill flex items-center justify-center text-ink hover:border-sage/40 transition-colors"
              >
                <ArrowLeft className="h-4.5 w-4.5" strokeWidth={2.2} />
              </button>

              <div className="flex items-center gap-2">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.84 }}
                  onClick={() => {
                    const added = toggleFavorite(product.id);
                    addToast({
                      title: added
                        ? "Disimpan ke Favorit"
                        : "Dihapus dari Favorit",
                      description: product.name,
                      variant: added ? "gold" : "info",
                    });
                  }}
                  aria-label={isFav ? "Hapus favorit" : "Simpan favorit"}
                  className="h-10 w-10 rounded-full glass-pill flex items-center justify-center text-ink hover:border-sage/40 transition-colors"
                >
                  <Heart
                    className={cn(
                      "h-4.5 w-4.5 transition-colors",
                      isFav ? "fill-danger text-danger" : "text-ink"
                    )}
                  />
                </motion.button>
                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="Bagikan menu"
                  className="h-10 w-10 rounded-full glass-pill flex items-center justify-center text-ink hover:border-sage/40 transition-colors"
                >
                  <Share2 className="h-4 w-4" strokeWidth={2} />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="overflow-y-auto flex-1 overscroll-contain">
              {/* Neutral Stone Studio Stage (Ref 3) */}
              <div
                style={{ backgroundColor: theme.tintBg }}
                className="relative h-[248px] sm:h-[268px] w-full flex items-center justify-center pt-6 pb-10 px-6"
              >
                <motion.div
                  initial={{ scale: 0.92, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  className="relative h-48 w-48 sm:h-52 sm:w-52 rounded-[26px] overflow-hidden"
                >
                  <LazyImage
                    src={product.image}
                    alt={product.name}
                    fallbackSrc={FALLBACK_COFFEE_IMAGE}
                    priority
                    className={
                      isCutoutImage(product.image)
                        ? "object-contain p-3 drop-shadow-[0_16px_22px_rgba(13,15,13,0.22)]"
                        : "object-cover rounded-[24px] shadow-float"
                    }
                  />
                </motion.div>

                {/* Floating Badges — Golden Ratio 21px Inset */}
                <div className="absolute left-phi-3 bottom-phi-4 flex items-center gap-phi-1">
                  {discountPct > 0 && (
                    <span className="rounded-full bg-sage text-canvas px-2.5 py-0.5 font-mono text-[10.5px] font-bold shadow-sm">
                      -{discountPct}%
                    </span>
                  )}
                  {product.isNew && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-canvas text-sage px-2.5 py-0.5 font-mono text-[10px] font-semibold shadow-sm">
                      <Sparkles className="h-2.5 w-2.5" />
                      NEW
                    </span>
                  )}
                </div>
              </div>

              {/* Curved Dark Editorial Panel — Golden Ratio Spacing */}
              <div className="relative -mt-6 rounded-t-[34px] bg-canvas-elevated border-t border-line-strong px-phi-3 pt-phi-3 pb-phi-4 space-y-phi-3">
                <div className="mx-auto -mt-2 mb-1 w-10 h-1 rounded-full bg-ink/15 sm:hidden" />

                {/* Title + Price Row */}
                <div className="space-y-phi-1">
                  <div className="flex items-start justify-between gap-phi-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-phi-1">
                        <BrandLogo brand={product.brand} size="sm" />
                        <span className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-tertiary truncate">
                          {product.category}
                        </span>
                      </div>
                      <h2 className="mt-phi-2 text-[24px] font-bold tracking-[-0.03em] leading-tight text-ink">
                        {product.name}
                      </h2>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="font-mono text-[20px] font-bold text-ink leading-none tabular-nums">
                        {formatRupiah(pricing.effectivePrice)}
                      </p>
                      {pricing.hasPromo && (
                        <p className="mt-1 font-mono text-[11.5px] text-ink-tertiary line-through tabular-nums">
                          {formatRupiah(pricing.normalPrice)}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Rating + Savings */}
                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-canvas-subtle border border-line px-2.5 py-0.5 font-mono text-[11px] font-semibold text-ink">
                      <Star className="h-3 w-3 fill-roast text-roast" />
                      {rating}
                    </span>
                    {pricing.hasPromo && (
                      <span className="rounded-full bg-sage/15 text-sage px-2.5 py-0.5 font-mono text-[11px] font-semibold">
                        Hemat {formatRupiah(totalUnitSavings)}
                      </span>
                    )}
                  </div>

                  {product.description && (
                    <p className="pt-1 text-[13.5px] text-ink-secondary leading-relaxed">
                      {product.description}
                    </p>
                  )}

                  {activeBrandNotice && (
                    <BrandNoticeBanner
                      notice={activeBrandNotice}
                      compact
                      className="mt-3"
                    />
                  )}
                </div>

                {/* Size Selector */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <p className="text-[13px] font-semibold text-ink">
                      Ukuran Cup
                    </p>
                    <span className="font-mono text-[10.5px] text-ink-tertiary uppercase">
                      {product.brand === "Tomoro Coffee"
                        ? "Khusus Regular"
                        : "Wajib"}
                    </span>
                  </div>
                  <div
                    className={cn(
                      "grid gap-2.5",
                      availableSizes.length === 1 ? "grid-cols-1" : "grid-cols-2"
                    )}
                  >
                    {availableSizes.map((opt) => {
                      const active = size === opt;
                      const isFood = product.category === "Food";
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setSize(opt)}
                          className={cn(
                            "rounded-[18px] px-4 py-3 border flex items-center justify-between transition-colors",
                            active
                              ? "bg-sage border-sage text-canvas"
                              : "bg-canvas-subtle border-line text-ink hover:border-line-strong"
                          )}
                        >
                          <div className="text-left">
                            <p className="text-[13.5px] font-bold leading-tight">
                              {opt}
                            </p>
                            {!isFood && (
                              <p
                                className={cn(
                                  "font-mono text-[10.5px] mt-0.5",
                                  active
                                    ? "text-canvas/70"
                                    : "text-ink-tertiary"
                                )}
                              >
                                {opt === "Large" ? "473 ml" : "355 ml"}
                              </p>
                            )}
                          </div>
                          <span
                            className={cn(
                              "font-mono text-[11px] font-semibold tabular-nums",
                              active ? "text-canvas" : "text-sage"
                            )}
                          >
                            {opt === "Large" && largeDelta > 0
                              ? `+${formatRupiah(largeDelta)}`
                              : "Std"}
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
                              "h-11 rounded-full border flex items-center justify-center gap-2 text-[13.5px] font-semibold transition-colors",
                              active
                                ? "bg-ink border-ink text-canvas"
                                : "bg-canvas-subtle border-line text-ink-secondary hover:text-ink"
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

                {/* Ice Level */}
                <AnimatePresence initial={false}>
                  {showIceSection && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.18 }}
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
                                  "h-10 rounded-full border text-[12.5px] font-semibold transition-colors",
                                  active
                                    ? "bg-sage border-sage text-canvas"
                                    : "bg-canvas-subtle border-line text-ink-secondary hover:text-ink"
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

                {/* Sugar Level with Ref 2 Segmented Level Bar */}
                {showSugarSection && (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <p className="text-[13px] font-semibold text-ink">
                        Level Gula
                      </p>
                      <span className="font-mono text-[11px] font-semibold text-sage">
                        {sugarLevel}
                      </span>
                    </div>

                    {/* 5-segment horizontal bar (Ref 2 Colombia Tolima Level bar) */}
                    <div
                      aria-hidden="true"
                      className="grid grid-cols-5 gap-1.5"
                    >
                      {Array.from({ length: 5 }).map((_, i) => {
                        const filled = i < SUGAR_SEGMENTS[sugarLevel];
                        return (
                          <span
                            key={i}
                            className={cn(
                              "h-1.5 rounded-full transition-colors duration-200",
                              filled ? "bg-sage" : "bg-ink/12"
                            )}
                          />
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-0.5">
                      {SUGAR_LEVEL_OPTIONS.map((opt) => {
                        const active = sugarLevel === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setSugarLevel(opt)}
                            className={cn(
                              "h-9 rounded-full border px-2 text-[12px] font-semibold transition-colors whitespace-nowrap",
                              active
                                ? "bg-sage border-sage text-canvas"
                                : "bg-canvas-subtle border-line text-ink-secondary hover:text-ink"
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

            {/* Bottom Action Bar — Golden Ratio 21px Breathing Room */}
            <div className="bg-canvas-elevated border-t border-line px-phi-3 py-phi-3 safe-bottom flex items-center gap-phi-2">
              {/* Qty Stepper */}
              <div className="h-12 rounded-full bg-canvas-subtle border border-line p-1 flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Kurangi jumlah"
                  disabled={qty <= 1}
                  className="h-9 w-9 rounded-full bg-canvas-elevated text-ink flex items-center justify-center disabled:opacity-35 hover:bg-canvas-hover transition-colors"
                >
                  <Minus className="h-3.5 w-3.5" strokeWidth={2.4} />
                </button>
                <span className="w-6 text-center font-mono text-[14px] font-bold text-ink tabular-nums">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(99, q + 1))}
                  aria-label="Tambah jumlah"
                  className="h-9 w-9 rounded-full bg-canvas-elevated text-ink flex items-center justify-center hover:bg-canvas-hover transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={2.4} />
                </button>
              </div>

              {/* Sage Cream Add CTA */}
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={handleAdd}
                className="flex-1 h-12 rounded-full bg-sage text-canvas font-semibold text-[13.5px] px-5 shadow-pill hover:bg-sage-hover transition-colors flex items-center justify-between gap-2"
              >
                <span className="truncate">Tambah Order</span>
                <span className="inline-flex items-center gap-1 font-mono font-bold tabular-nums shrink-0">
                  {formatRupiah(pricing.effectivePrice * qty)}
                  <ArrowUpRight className="h-4 w-4" strokeWidth={2.4} />
                </span>
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
