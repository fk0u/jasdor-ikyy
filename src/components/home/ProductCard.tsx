"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Sparkles } from "lucide-react";
import type { Product } from "@/types";
import { calcDiscountPercent, formatRupiah } from "@/lib/format";
import { FALLBACK_COFFEE_IMAGE } from "@/lib/constants";
import { Badge } from "@/components/ui/Badge";

interface ProductCardProps {
  product: Product;
  onOpen: (product: Product) => void;
  index?: number;
}

export function ProductCard({ product, onOpen, index = 0 }: ProductCardProps) {
  const [imgSrc, setImgSrc] = useState(product.image);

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

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.34,
        delay: Math.min(index * 0.035, 0.28),
        ease: [0.22, 1, 0.36, 1],
      }}
      whileTap={{ scale: 0.985 }}
      onClick={() => onOpen(product)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen(product);
        }
      }}
      className="group relative flex flex-col rounded-[20px] bg-obsidian-800/85 border border-white/[0.08] p-2.5 sm:p-3 cursor-pointer hover:border-gold/35 hover:bg-obsidian-800 transition-colors shadow-card focus-visible:outline-gold"
    >
      {/* Image Container */}
      <div className="relative aspect-square w-full overflow-hidden rounded-[15px] bg-obsidian-700">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imgSrc}
          alt={product.name}
          loading="lazy"
          onError={() => {
            if (imgSrc !== FALLBACK_COFFEE_IMAGE) {
              setImgSrc(FALLBACK_COFFEE_IMAGE);
            }
          }}
          className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian-950/60 via-transparent to-transparent" />

        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-wrap gap-1.5">
          {discountPct > 0 && <Badge variant="promo">-{discountPct}%</Badge>}
          {product.isNew && (
            <Badge variant="new">
              <Sparkles className="h-2.5 w-2.5" />
              New
            </Badge>
          )}
        </div>
      </div>

      {/* Info */}
      <div className="flex flex-1 flex-col pt-3 px-0.5">
        <p className="text-[11px] font-medium text-gold/85 tracking-wide truncate">
          {product.brand}
        </p>
        <h3 className="mt-0.5 text-[14px] sm:text-[15px] font-semibold text-ink leading-snug line-clamp-2 min-h-[2.45em]">
          {product.name}
        </h3>
        {product.description && (
          <p className="mt-1 hidden sm:block text-[12px] text-ink-tertiary leading-relaxed line-clamp-2">
            {product.description}
          </p>
        )}

        <div className="mt-auto pt-3 flex items-end justify-between gap-2">
          <div className="min-w-0">
            {hasPromo && (
              <p className="text-[11px] text-ink-tertiary line-through leading-none mb-1">
                {formatRupiah(product.basePrice)}
              </p>
            )}
            <p className="text-[15px] sm:text-[16px] font-bold text-ink leading-none">
              {formatRupiah(sellPrice)}
            </p>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={(e) => {
              e.stopPropagation();
              onOpen(product);
            }}
            aria-label={`Tambah ${product.name}`}
            className="h-9 px-2.5 sm:px-3 rounded-[12px] bg-gold-gradient text-obsidian-950 font-semibold text-[12px] inline-flex items-center gap-1 shadow-gold-sm shrink-0 hover:brightness-105 transition-all"
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} />
            <span className="hidden sm:inline">Tambah</span>
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}
