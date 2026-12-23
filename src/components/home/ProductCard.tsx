"use client";

import { memo, useCallback } from "react";
import { Heart, Minus, Plus, Sparkles, Star } from "lucide-react";
import type { Product } from "@/types";
import { calcDiscountPercent, formatRupiah } from "@/lib/format";
import {
  FALLBACK_COFFEE_IMAGE,
  getBrandTheme,
  getProductRating,
  isCutoutImage,
} from "@/lib/constants";
import { LazyImage } from "@/components/ui/LazyImage";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useUIStore } from "@/store/useUIStore";
import { useCartStore } from "@/store/useCartStore";
import { useMounted } from "@/hooks/useMounted";
import { cn } from "@/lib/utils";

interface ProductCardProps {
  product: Product;
  onOpen: (product: Product) => void;
  index?: number;
}

function ProductCardInner({ product, onOpen, index = 0 }: ProductCardProps) {
  const mounted = useMounted();
  const isFavRaw = useUIStore((s) => s.favoriteIds.includes(product.id));
  const toggleFavorite = useUIStore((s) => s.toggleFavorite);
  const addToast = useUIStore((s) => s.addToast);

  // Narrow selector for live item count in cart (only this card re-renders)
  const cartQtyRaw = useCartStore((s) =>
    s.items.reduce(
      (sum, item) => (item.productId === product.id ? sum + item.quantity : sum),
      0
    )
  );
  const quickAddProduct = useCartStore((s) => s.quickAddProduct);
  const decrementProduct = useCartStore((s) => s.decrementProduct);

  const isFav = mounted && isFavRaw;
  const cartQty = mounted ? cartQtyRaw : 0;
  const theme = getBrandTheme(product.brand);
  const rating = getProductRating(product.id);

  const hasPromo =
    typeof product.promoPrice === "number" &&
    product.promoPrice > 0 &&
    product.promoPrice < product.basePrice;
  const sellPrice = hasPromo
    ? (product.promoPrice as number)
    : product.basePrice;
  const discountPct = hasPromo
    ? calcDiscountPercent(product.basePrice, product.promoPrice)
    : 0;

  const cutout = isCutoutImage(product.image);

  const handleOpen = useCallback(() => onOpen(product), [onOpen, product]);

  const handleQuickAdd = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      quickAddProduct(product);
      if (cartQty === 0) {
        addToast({
          title: `+1 ${product.name}`,
          description: "Standar (Regular · Ice · Normal). Ketuk kartu untuk ubah.",
          variant: "success",
        });
      }
    },
    [quickAddProduct, product, cartQty, addToast]
  );

  const handleDecrement = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      decrementProduct(product.id);
    },
    [decrementProduct, product.id]
  );

  const handleToggleFav = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      const added = toggleFavorite(product.id);
      addToast({
        title: added ? "Disimpan ke Favorit" : "Dihapus dari Favorit",
        description: product.name,
        variant: added ? "gold" : "info",
      });
    },
    [toggleFavorite, addToast, product.id, product.name]
  );

  return (
    <article
      onClick={handleOpen}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleOpen();
        }
      }}
      className={cn(
        "group card-lift active:scale-[0.985] flex flex-col rounded-[21px] bg-canvas-elevated border p-phi-2 cursor-pointer focus-visible:outline-sage",
        cartQty > 0
          ? "border-sage/60 ring-1 ring-sage/25"
          : "border-line hover:border-sage/35"
      )}
    >
      {/* Crisp Neutral Stone Studio Stage */}
      <div
        style={{ backgroundColor: theme.tintBg }}
        className="relative aspect-square w-full overflow-hidden rounded-[13px]"
      >
        <LazyImage
          src={product.image}
          alt={product.name}
          fallbackSrc={FALLBACK_COFFEE_IMAGE}
          priority={index < 4}
          className={cn(
            "transition-transform duration-300 ease-out group-hover:scale-105",
            cutout ? "object-contain p-phi-2" : "object-cover"
          )}
        />

        {/* Top Row: Badges + Favorite (Golden Ratio 13px inset) */}
        <div className="absolute top-phi-2 inset-x-phi-2 flex items-start justify-between gap-phi-1">
          <div className="flex flex-col items-start gap-1">
            {discountPct > 0 && (
              <span className="rounded-full bg-sage text-canvas px-2 py-0.5 font-mono text-[10px] font-bold">
                -{discountPct}%
              </span>
            )}
            {product.isNew && (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-canvas text-sage border border-line px-2 py-0.5 font-mono text-[9.5px] font-semibold">
                <Sparkles className="h-2.5 w-2.5" />
                NEW
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleToggleFav}
            aria-label={isFav ? "Hapus dari favorit" : "Simpan ke favorit"}
            className="h-8 w-8 rounded-full bg-canvas/95 border border-line flex items-center justify-center hover:bg-canvas active:scale-90 transition-transform"
          >
            <Heart
              className={cn(
                "h-3.5 w-3.5 transition-colors",
                isFav ? "fill-danger text-danger" : "text-ink"
              )}
            />
          </button>
        </div>

        {/* Bottom-left minimal rating */}
        <span className="absolute bottom-phi-2 left-phi-2 inline-flex items-center gap-1 rounded-full bg-canvas/95 border border-line px-2 py-0.5 font-mono text-[10px] font-semibold text-ink">
          <Star className="h-2.5 w-2.5 fill-roast text-roast" />
          {rating}
        </span>
      </div>

      {/* Info + 1-Tap Quick Add / Inline Stepper */}
      <div className="flex flex-1 flex-col pt-phi-2 px-1 pb-1">
        <BrandLogo brand={product.brand} size="xs" className="self-start" />
        <h3 className="mt-phi-1 text-[14px] sm:text-[15px] font-bold tracking-[-0.015em] text-ink leading-snug line-clamp-2 min-h-[2.4em]">
          {product.name}
        </h3>
        <p className="mt-0.5 text-[11px] text-ink-tertiary truncate">
          {product.category}
        </p>

        <div className="mt-auto pt-phi-2 flex items-end justify-between gap-1.5">
          <div className="min-w-0">
            {hasPromo && (
              <p className="font-mono text-[10.5px] text-ink-tertiary line-through leading-none mb-0.5 tabular-nums">
                {formatRupiah(product.basePrice)}
              </p>
            )}
            <p className="font-mono text-[14.5px] sm:text-[15.5px] font-bold text-ink leading-none tabular-nums">
              {formatRupiah(sellPrice)}
            </p>
          </div>

          {cartQty > 0 ? (
            <div
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 rounded-full bg-sage text-canvas p-0.5 shrink-0"
            >
              <button
                type="button"
                onClick={handleDecrement}
                aria-label={`Kurangi ${product.name}`}
                className="h-7 w-7 rounded-full bg-canvas/20 hover:bg-canvas/30 flex items-center justify-center active:scale-90 transition-transform"
              >
                <Minus className="h-3.5 w-3.5" strokeWidth={2.6} />
              </button>
              <span className="min-w-[18px] text-center font-mono text-[12px] font-bold tabular-nums">
                {cartQty}
              </span>
              <button
                type="button"
                onClick={handleQuickAdd}
                aria-label={`Tambah ${product.name}`}
                className="h-7 w-7 rounded-full bg-canvas text-ink flex items-center justify-center active:scale-90 transition-transform"
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={2.6} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleQuickAdd}
              aria-label={`Tambah cepat ${product.name}`}
              title="Tambah cepat (standar)"
              className="h-8 w-8 sm:h-9 sm:w-9 rounded-full bg-ink text-canvas hover:bg-sage flex items-center justify-center shrink-0 active:scale-90 transition-colors"
            >
              <Plus className="h-4 w-4" strokeWidth={2.5} />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export const ProductCard = memo(ProductCardInner);
