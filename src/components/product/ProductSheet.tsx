"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import {
  ArrowLeft,
  Flame,
  Heart,
  Minus,
  Plus,
  Share2,
  ShoppingBag,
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
import { BrandNoticeBanner } from "@/components/home/BrandNoticeBanner";
import { cn } from "@/lib/utils";

const SUGAR_FILL: Record<SugarLevelOption, number> = {
  "No Sugar": 10,
  "Less Sugar": 42,
  Normal: 72,
  Extra: 100,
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

  useEffect(() => {
    if (!product) return;
    setSize(product.availableSizes[0] ?? "Regular");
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
        await navigator.clipboard.writeText(`${shareText} ${window.location.href}`);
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
            transition={{ duration: 0.24 }}
            onClick={closeSheet}
            className="absolute inset-0 bg-obsidian/60 backdrop-blur-sm"
          />

          {/* Sheet / Modal */}
          <motion.div
            initial={{ y: "100%", opacity: 0.92 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "100%", opacity: 0.8 }}
            transition={{ type: "spring", stiffness: 360, damping: 34 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.4 }}
            onDragEnd={handleDragEnd}
            style={{ backgroundColor: theme.tintBg }}
            className="relative w-full sm:max-w-[490px] max-h-[94dvh] flex flex-col rounded-t-[36px] sm:rounded-[32px] shadow-dock overflow-hidden"
          >
            {/* Floating Top Actions (Back / Favorite / Share) */}
            <div className="absolute top-4 inset-x-4 z-20 flex items-center justify-between">
              <button
                type="button"
                onClick={closeSheet}
                aria-label="Kembali"
                className="h-10 w-10 rounded-full bg-white/90 backdrop-blur-md shadow-soft flex items-center justify-center text-ink hover:bg-white transition-colors"
              >
                <ArrowLeft className="h-5 w-5" strokeWidth={2.2} />
              </button>

              <div className="flex items-center gap-2">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.76 }}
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
                  className="h-10 w-10 rounded-full bg-white/90 backdrop-blur-md shadow-soft flex items-center justify-center text-ink hover:bg-white transition-colors"
                >
                  <Heart
                    className={cn(
                      "h-5 w-5 transition-colors",
                      isFav ? "fill-danger text-danger" : "text-ink"
                    )}
                  />
                </motion.button>
                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="Bagikan menu"
                  className="h-10 w-10 rounded-full bg-white/90 backdrop-blur-md shadow-soft flex items-center justify-center text-ink hover:bg-white transition-colors"
                >
                  <Share2 className="h-4.5 w-4.5" strokeWidth={2} />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="overflow-y-auto flex-1 overscroll-contain">
              {/* Brand-Tinted Hero Photo Backdrop (Brewly + Cuppio inspired) */}
              <div
                style={{ backgroundColor: theme.tintBg }}
                className="relative h-[268px] sm:h-[288px] w-full flex items-center justify-center pt-6 pb-8 px-6"
              >
                {/* Soft decorative ring */}
                <div className="absolute h-52 w-52 rounded-full bg-white/45 blur-xl" />

                <motion.div
                  initial={{ scale: 0.88, opacity: 0, y: 14 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  transition={{ type: "spring", stiffness: 260, damping: 24 }}
                  className="relative h-52 w-52 sm:h-56 sm:w-56 rounded-[34px] overflow-hidden border-[5px] border-white/90 shadow-float bg-white"
                >
                  <LazyImage
                    src={product.image}
                    alt={product.name}
                    fallbackSrc={FALLBACK_COFFEE_IMAGE}
                    priority
                    className={
                      isCutoutImage(product.image)
                        ? "object-contain p-4 drop-shadow-[0_14px_20px_rgba(20,22,21,0.18)]"
                        : "object-cover"
                    }
                  />
                </motion.div>

                {/* Vertical floating badge stack on left */}
                <div className="absolute left-5 bottom-12 flex flex-col gap-1.5">
                  {discountPct > 0 && (
                    <span className="rounded-full bg-danger text-white px-2.5 py-1 text-[11px] font-bold shadow-sm">
                      -{discountPct}%
                    </span>
                  )}
                  {product.isNew && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-obsidian text-gold-light px-2.5 py-1 text-[10.5px] font-bold shadow-sm">
                      <Sparkles className="h-2.5 w-2.5" />
                      New
                    </span>
                  )}
                </div>
              </div>

              {/* Curved Crisp White Panel */}
              <div className="relative -mt-6 rounded-t-[36px] bg-white px-6 pt-7 pb-6 space-y-6 shadow-[0_-12px_32px_rgba(20,22,21,0.06)]">
                <div className="mx-auto -mt-4 mb-2 w-10 h-1 rounded-full bg-ink/10 sm:hidden" />

                {/* Title + Price Row */}
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p
                        style={{ color: theme.accentHex }}
                        className="text-[11px] font-bold uppercase tracking-wider"
                      >
                        {product.brand} · {product.category}
                      </p>
                      <h2 className="mt-0.5 font-serif text-[26px] font-bold leading-tight text-ink">
                        {product.name}
                      </h2>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="text-[22px] font-extrabold text-ink leading-none tabular-nums">
                        {formatRupiah(pricing.effectivePrice)}
                      </p>
                      {pricing.hasPromo && (
                        <p className="mt-1 text-[12px] text-ink-tertiary line-through tabular-nums">
                          {formatRupiah(pricing.normalPrice)}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Rating + Savings */}
                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-gold-soft px-2.5 py-0.5 text-[12px] font-bold text-[#7B590F]">
                      <Star className="h-3.5 w-3.5 fill-gold text-gold" />
                      {rating}
                    </span>
                    {pricing.hasPromo && (
                      <span className="rounded-full bg-success-soft text-success px-2.5 py-0.5 text-[11.5px] font-semibold">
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

                {/* Size Selector (Brewly/Cuppio Pill Cards with ml) */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <p className="text-[13.5px] font-bold text-ink">
                      Ukuran Cup
                    </p>
                    <span className="text-[11px] font-semibold text-ink-tertiary">
                      Wajib dipilih
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {product.availableSizes.map((opt) => {
                      const active = size === opt;
                      const isFood = product.category === "Food";
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setSize(opt)}
                          className={cn(
                            "rounded-[20px] px-4 py-3 border-2 flex items-center justify-between transition-all",
                            active
                              ? "bg-espresso border-espresso text-cream-50 shadow-pill"
                              : "bg-cream-100 border-transparent text-ink hover:border-espresso/25"
                          )}
                        >
                          <div className="text-left">
                            <p className="text-[14px] font-bold leading-tight">
                              {opt}
                            </p>
                            {!isFood && (
                              <p
                                className={cn(
                                  "text-[11px] mt-0.5",
                                  active ? "text-white/70" : "text-ink-tertiary"
                                )}
                              >
                                {opt === "Large" ? "473 ml" : "355 ml"}
                              </p>
                            )}
                          </div>
                          <span
                            className={cn(
                              "text-[11.5px] font-bold tabular-nums",
                              active ? "text-gold-light" : "text-roast"
                            )}
                          >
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
                    <p className="text-[13.5px] font-bold text-ink">
                      Temperatur
                    </p>
                    <div className="grid grid-cols-2 gap-3">
                      {(["Ice", "Hot"] as TemperatureOption[]).map((opt) => {
                        const active = temperature === opt;
                        const Icon = opt === "Ice" ? Snowflake : Flame;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setTemperature(opt)}
                            className={cn(
                              "h-12 rounded-full border-2 flex items-center justify-center gap-2 text-[14px] font-semibold transition-all",
                              active
                                ? "bg-obsidian border-obsidian text-cream-50 shadow-soft"
                                : "bg-cream-100 border-transparent text-ink-secondary hover:text-ink"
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
                        <p className="text-[13.5px] font-bold text-ink">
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
                                  "h-11 rounded-full border text-[13px] font-semibold transition-all",
                                  active
                                    ? "bg-espresso border-espresso text-cream-50 shadow-sm"
                                    : "bg-cream-100 border-transparent text-ink-secondary hover:text-ink"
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

                {/* Sugar Level with Animated Sweetness Bar */}
                {showSugarSection && (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <p className="text-[13.5px] font-bold text-ink">
                        Level Gula
                      </p>
                      <span className="text-[11.5px] font-semibold text-roast">
                        {sugarLevel}
                      </span>
                    </div>

                    {/* Visual sweetness bar */}
                    <div className="h-1.5 w-full rounded-full bg-cream-200 overflow-hidden">
                      <motion.div
                        animate={{ width: `${SUGAR_FILL[sugarLevel]}%` }}
                        transition={{ type: "spring", stiffness: 320, damping: 28 }}
                        className="h-full rounded-full bg-gradient-to-r from-espresso via-gold to-roast"
                      />
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {SUGAR_LEVEL_OPTIONS.map((opt) => {
                        const active = sugarLevel === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setSugarLevel(opt)}
                            className={cn(
                              "h-10 rounded-full border px-2 text-[12px] font-semibold transition-all whitespace-nowrap",
                              active
                                ? "bg-roast border-roast text-white shadow-sm"
                                : "bg-cream-100 border-transparent text-ink-secondary hover:text-ink"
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

            {/* Bottom Action Bar (Brewly inspired) */}
            <div className="bg-white border-t border-ink/[0.06] px-5 py-4 safe-bottom flex items-center gap-3">
              {/* Qty Stepper */}
              <div className="h-13 rounded-full bg-cream-200 p-1 flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Kurangi jumlah"
                  disabled={qty <= 1}
                  className="h-10 w-10 rounded-full bg-white text-ink shadow-sm flex items-center justify-center disabled:opacity-40 hover:bg-cream-50 transition-colors"
                >
                  <Minus className="h-4 w-4" strokeWidth={2.4} />
                </button>
                <span className="w-6 text-center text-[16px] font-extrabold text-ink tabular-nums">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(99, q + 1))}
                  aria-label="Tambah jumlah"
                  className="h-10 w-10 rounded-full bg-white text-ink shadow-sm flex items-center justify-center hover:bg-cream-50 transition-colors"
                >
                  <Plus className="h-4 w-4" strokeWidth={2.4} />
                </button>
              </div>

              {/* Add to Order Button */}
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={handleAdd}
                className="flex-1 h-12 rounded-full bg-espresso text-cream-50 font-semibold text-[14px] px-5 shadow-pill hover:bg-espresso-light transition-colors flex items-center justify-between gap-2"
              >
                <span className="inline-flex items-center gap-2 truncate">
                  <ShoppingBag className="h-4 w-4 text-gold-light shrink-0" />
                  <span className="truncate">Tambah Order</span>
                </span>
                <span className="font-bold tabular-nums shrink-0 text-gold-light">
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
