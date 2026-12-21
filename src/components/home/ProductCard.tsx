"use client";

import { memo, useCallback } from "react";
import { motion } from "framer-motion";
import { Heart, Plus, Sparkles, Star } from "lucide-react";
import type { Product } from "@/types";
import { calcDiscountPercent, formatRupiah } from "@/lib/format";
import {
  FALLBACK_COFFEE_IMAGE,
  getBrandTheme,
  getProductRating,
  isCutoutImage,
} from "@/lib/constants";
import { LazyImage } from "@/components/ui/LazyImage";
import { useUIStore } from "@/store/useUIStore";
import { useMounted } from "@/hooks/useMounted";
import { cn } from "@/lib/utils";

interface ProductCardProps {
  product: Product;
  onOpen: (product: Product) => void;
  index?: number;
}

function ProductCardInner({ product, onOpen, index = 0 }: ProductCardProps) {
  const mounted = useMounted();
  // Narrow boolean selector: prevents unrelated cards from re-rendering when another item is favorited
  const isFavRaw = useUIStore((s) => s.favoriteIds.includes(product.id));
  const toggleFavorite = useUIStore((s) => s.toggleFavorite);
  const addToast = useUIStore((s) => s.addToast);

  const isFav = mounted && isFavRaw;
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

  const isAltBtn = index % 2 === 1;
  const cutout = isCutoutImage(product.image);

  const handleOpen = useCallback(() => onOpen(product), [onOpen, product]);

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
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.28,
        delay: Math.min(index * 0.025, 0.18),
        ease: [0.22, 1, 0.36, 1],
      }}
      whileTap={{ scale: 0.985 }}
      onClick={handleOpen}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleOpen();
        }
      }}
      style={{
        contentVisibility: "auto",
        containIntrinsicSize: "auto 290px",
      }}
      className="group relative flex flex-col rounded-[24px] bg-white border border-ink/[0.06] p-2.5 sm:p-3 cursor-pointer shadow-card hover:-translate-y-0.5 transition-transform duration-200 focus-visible:outline-espresso"
    >
      {/* Tinted Photo Frame */}
      <div
        style={{ backgroundColor: theme.tintBg }}
        className="relative aspect-square w-full overflow-hidden rounded-[18px]"
      >
        <LazyImage
          src={product.image}
          alt={product.name}
          fallbackSrc={FALLBACK_COFFEE_IMAGE}
          priority={index < 4}
          className={cn(
            "transition-transform duration-500 ease-out group-hover:scale-105",
            cutout
              ? "object-contain p-2.5 drop-shadow-[0_10px_14px_rgba(20,22,21,0.16)]"
              : "object-cover"
          )}
        />

        {/* Top Row: Badges + Favorite Heart */}
        <div className="absolute top-2 inset-x-2 flex items-start justify-between gap-1">
          <div className="flex flex-col items-start gap-1">
            {discountPct > 0 && (
              <span className="rounded-full bg-danger text-white px-2 py-0.5 text-[10px] font-bold shadow-sm">
                -{discountPct}%
              </span>
            )}
            {product.isNew && (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-obsidian text-gold-light px-2 py-0.5 text-[10px] font-bold shadow-sm">
                <Sparkles className="h-2.5 w-2.5" />
                New
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleToggleFav}
            aria-label={isFav ? "Hapus dari favorit" : "Simpan ke favorit"}
            className="h-8 w-8 rounded-full bg-white/90 backdrop-blur-md shadow-sm flex items-center justify-center hover:bg-white active:scale-75 transition-all"
          >
            <Heart
              className={cn(
                "h-4 w-4 transition-colors",
                isFav ? "fill-danger text-danger" : "text-ink-secondary"
              )}
            />
          </button>
        </div>

        {/* Bottom-left rating chip */}
        <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-white/90 backdrop-blur-md px-2 py-0.5 text-[10.5px] font-bold text-ink shadow-sm">
          <Star className="h-2.5 w-2.5 fill-gold text-gold" />
          {rating}
        </span>
      </div>

      {/* Info */}
      <div className="flex flex-1 flex-col pt-3 px-1">
        <p
          style={{ color: theme.accentHex }}
          className="text-[10.5px] font-bold tracking-wide truncate uppercase"
        >
          {product.brand}
        </p>
        <h3 className="mt-0.5 text-[14.5px] sm:text-[15.5px] font-bold text-ink leading-snug line-clamp-2 min-h-[2.4em]">
          {product.name}
        </h3>
        <p className="mt-0.5 text-[11px] text-ink-tertiary truncate">
          {product.category}
        </p>

        <div className="mt-auto pt-3 flex items-end justify-between gap-2">
          <div className="min-w-0">
            {hasPromo && (
              <p className="text-[11px] text-ink-tertiary line-through leading-none mb-0.5 tabular-nums">
                {formatRupiah(product.basePrice)}
              </p>
            )}
            <p className="text-[15.5px] sm:text-[16.5px] font-extrabold text-ink leading-none tabular-nums">
              {formatRupiah(sellPrice)}
            </p>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleOpen();
            }}
            aria-label={`Tambah ${product.name}`}
            className={cn(
              "h-9 w-9 sm:h-10 sm:w-10 rounded-full text-white flex items-center justify-center shrink-0 shadow-sm active:scale-90 transition-all",
              isAltBtn
                ? "bg-roast hover:bg-roast-light"
                : "bg-espresso hover:bg-espresso-light"
            )}
          >
            <Plus className="h-4.5 w-4.5" strokeWidth={2.5} />
          </button>
        </div>
      </div>
    </motion.article>
  );
}

export const ProductCard = memo(ProductCardInner);
