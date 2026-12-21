"use client";

import { motion } from "framer-motion";
import { Heart, ShoppingBag, Star } from "lucide-react";
import type { Product } from "@/types";
import {
  FALLBACK_COFFEE_IMAGE,
  getBrandTheme,
  getProductRating,
  isCutoutImage,
} from "@/lib/constants";
import { calcDiscountPercent, formatRupiah } from "@/lib/format";
import { LazyImage } from "@/components/ui/LazyImage";
import { useUIStore } from "@/store/useUIStore";
import { useMounted } from "@/hooks/useMounted";
import { cn } from "@/lib/utils";

interface FeaturedCarouselProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
}

/**
 * Cuppio-inspired horizontal pastel-tinted peek carousel for top picks.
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
    <section className="space-y-3">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="font-serif text-[21px] sm:text-[24px] font-bold text-ink leading-tight">
            Rekomendasi <span className="italic text-roast">Spesial</span>
          </h2>
          <p className="text-[12px] text-ink-secondary">
            Geser untuk melihat pilihan paling favorit
          </p>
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

          return (
            <motion.article
              key={product.id}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05, duration: 0.35 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSelectProduct(product)}
              style={{
                backgroundColor: theme.tintBg,
                borderColor: theme.tintBorder,
              }}
              className="snap-start shrink-0 w-[238px] sm:w-[258px] rounded-[28px] border p-4 flex flex-col justify-between cursor-pointer shadow-card hover:-translate-y-1 transition-transform duration-300"
            >
              {/* Header: Name + Rating + Heart */}
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p
                    style={{ color: theme.accentHex }}
                    className="text-[10.5px] font-bold uppercase tracking-wider"
                  >
                    {product.brand}
                  </p>
                  <h3 className="font-serif text-[19px] font-bold text-ink leading-tight line-clamp-2 mt-0.5">
                    {product.name}
                  </h3>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/85 px-2 py-0.5 text-[11px] font-bold text-ink shadow-sm">
                      <Star className="h-3 w-3 fill-gold text-gold" />
                      {rating}
                    </span>
                    {discountPct > 0 && (
                      <span className="rounded-full bg-danger px-2 py-0.5 text-[10px] font-bold text-white">
                        -{discountPct}%
                      </span>
                    )}
                  </div>
                </div>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.78 }}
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
                  className="h-9 w-9 rounded-full bg-white/85 shadow-sm flex items-center justify-center shrink-0 hover:bg-white transition-colors"
                >
                  <Heart
                    className={cn(
                      "h-4.5 w-4.5 transition-colors",
                      isFav ? "fill-danger text-danger" : "text-ink-secondary"
                    )}
                  />
                </motion.button>
              </div>

              {/* Hero Image */}
              <div className="my-3.5 relative h-[132px] w-full rounded-[20px] overflow-hidden bg-white/40">
                <LazyImage
                  src={product.image}
                  alt={product.name}
                  fallbackSrc={FALLBACK_COFFEE_IMAGE}
                  priority={idx < 2}
                  className={cn(
                    "hover:scale-105 transition-transform duration-500",
                    isCutoutImage(product.image)
                      ? "object-contain p-2 drop-shadow-[0_10px_16px_rgba(20,22,21,0.16)]"
                      : "object-cover"
                  )}
                />
              </div>

              {/* Bottom Pill Row (Price + Dark Bag Button) */}
              <div className="rounded-full bg-white/75 backdrop-blur-sm border border-white px-3.5 py-1.5 flex items-center justify-between gap-2 shadow-sm">
                <div className="min-w-0">
                  {hasPromo && (
                    <p className="text-[10px] text-ink-tertiary line-through leading-none">
                      {formatRupiah(product.basePrice)}
                    </p>
                  )}
                  <p className="text-[14.5px] font-bold text-ink leading-tight tabular-nums">
                    {formatRupiah(sellPrice)}
                  </p>
                </div>
                <span className="h-9 w-9 rounded-full bg-obsidian text-cream-50 flex items-center justify-center shrink-0 shadow-sm">
                  <ShoppingBag className="h-4 w-4" strokeWidth={2.2} />
                </span>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
