"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, Heart, Plus, Star } from "lucide-react";
import type { Product } from "@/types";
import {
  FALLBACK_COFFEE_IMAGE,
  getBrandTheme,
  getProductRating,
  isCutoutImage,
} from "@/lib/constants";
import { calcDiscountPercent, formatRupiah } from "@/lib/format";
import { LazyImage } from "@/components/ui/LazyImage";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useUIStore } from "@/store/useUIStore";
import { useMounted } from "@/hooks/useMounted";
import { cn } from "@/lib/utils";

interface FeaturedCarouselProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
}

/**
 * Editorial Specialty Spotlight Carousel (Ref 2 & 3 card language).
 */
export function FeaturedCarousel({
  products,
  onSelectProduct,
}: FeaturedCarouselProps) {
  const mounted = useMounted();
  const favoriteIds = useUIStore((s) => s.favoriteIds);
  const toggleFavorite = useUIStore((s) => s.toggleFavorite);
  const addToast = useUIStore((s) => s.addToast);

  if (products.length === 0) return null;

  return (
    <section className="space-y-3.5">
      <div className="flex items-end justify-between">
        <div>
          <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-sage">
            Curated Picks
          </p>
          <h2 className="mt-0.5 text-[22px] sm:text-[25px] font-bold tracking-[-0.03em] text-ink leading-tight">
            Rekomendasi Spesial
          </h2>
        </div>
      </div>

      <div className="flex gap-3.5 overflow-x-auto no-scrollbar snap-x snap-mandatory -mx-4 px-4 sm:mx-0 sm:px-0 pb-2">
        {products.map((product, idx) => {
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
          const isFav = mounted && favoriteIds.includes(product.id);
          const cutout = isCutoutImage(product.image);

          return (
            <motion.article
              key={product.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(idx * 0.04, 0.16), duration: 0.24 }}
              whileTap={{ scale: 0.975 }}
              onClick={() => onSelectProduct(product)}
              className="card-lift snap-start shrink-0 w-[236px] sm:w-[254px] rounded-[24px] bg-canvas-elevated border border-line hover:border-sage/35 overflow-hidden flex flex-col cursor-pointer"
            >
              {/* Clean Stone Studio Stage (Ref 3) */}
              <div
                style={{ backgroundColor: theme.tintBg }}
                className="relative h-[164px] w-full flex items-center justify-center overflow-hidden"
              >
                <LazyImage
                  src={product.image}
                  alt={product.name}
                  fallbackSrc={FALLBACK_COFFEE_IMAGE}
                  priority={idx < 2}
                  className={cn(
                    "transition-transform duration-300 ease-out hover:scale-105",
                    cutout
                      ? "object-contain p-3.5 drop-shadow-[0_12px_18px_rgba(13,15,13,0.2)]"
                      : "object-cover"
                  )}
                />

                {/* Top Overlay Controls — Golden Ratio Inset (13px) */}
                <div className="absolute top-phi-2 inset-x-phi-2 flex items-center justify-between gap-phi-1">
                  <span className="inline-flex items-center gap-1 rounded-full bg-canvas/85 backdrop-blur-md px-2.5 py-1 font-mono text-[10.5px] font-semibold text-ink">
                    <Star className="h-2.5 w-2.5 fill-roast text-roast" />
                    {rating}
                  </span>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      const added = toggleFavorite(product.id);
                      addToast({
                        title: added
                          ? "Disimpan ke Favorit"
                          : "Dihapus dari Favorit",
                        description: product.name,
                        variant: added ? "gold" : "info",
                      });
                    }}
                    aria-label={isFav ? "Hapus favorit" : "Tambah favorit"}
                    className="h-8 w-8 rounded-full bg-canvas/80 backdrop-blur-md flex items-center justify-center hover:bg-canvas active:scale-90 transition-all"
                  >
                    <Heart
                      className={cn(
                        "h-3.5 w-3.5 transition-colors",
                        isFav ? "fill-danger text-danger" : "text-ink"
                      )}
                    />
                  </button>
                </div>

                {discountPct > 0 && (
                  <span className="absolute bottom-phi-2 left-phi-2 rounded-full bg-sage text-canvas px-2.5 py-0.5 font-mono text-[10px] font-bold">
                    -{discountPct}%
                  </span>
                )}
              </div>

              {/* Dark Editorial Metadata Body (Ref 2 — Golden Ratio Padding) */}
              <div className="p-phi-3 flex flex-1 flex-col justify-between gap-phi-2">
                <div>
                  <div className="flex items-center gap-phi-1">
                    <BrandLogo brand={product.brand} size="xs" />
                  </div>
                  <h3 className="mt-phi-1 text-[16px] font-bold tracking-[-0.02em] text-ink leading-snug line-clamp-1">
                    {product.name}
                  </h3>
                  <p className="mt-0.5 text-[11.5px] text-ink-secondary line-clamp-1">
                    {product.category}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <div className="min-w-0">
                    {hasPromo && (
                      <p className="font-mono text-[10.5px] text-ink-tertiary line-through leading-none mb-0.5 tabular-nums">
                        {formatRupiah(product.basePrice)}
                      </p>
                    )}
                    <p className="font-mono text-[15px] font-bold text-ink leading-none tabular-nums">
                      {formatRupiah(sellPrice)}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="h-8 w-8 rounded-full bg-ink text-canvas flex items-center justify-center shrink-0">
                      <Plus className="h-4 w-4" strokeWidth={2.4} />
                    </span>
                    <span className="h-8 w-8 rounded-full border border-line-strong text-ink-secondary flex items-center justify-center shrink-0">
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
