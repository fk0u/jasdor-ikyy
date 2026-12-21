"use client";

import { motion } from "framer-motion";
import { Minus, Plus, Trash2 } from "lucide-react";
import type { CartItem } from "@/types";
import { calcDiscountPercent, formatRupiah } from "@/lib/format";
import {
  FALLBACK_COFFEE_IMAGE,
  getBrandTheme,
  isCutoutImage,
} from "@/lib/constants";
import { LazyImage } from "@/components/ui/LazyImage";

interface CartItemRowProps {
  item: CartItem;
  onUpdateQty: (cartKey: string, delta: number) => void;
  onRemove: (cartKey: string) => void;
}

export function CartItemRow({
  item,
  onUpdateQty,
  onRemove,
}: CartItemRowProps) {
  const theme = getBrandTheme(item.brand);
  const lineTotal = item.unitPrice * item.quantity;
  const lineNormal = item.unitNormalPrice * item.quantity;
  const hasSavings = lineNormal > lineTotal;
  const discountPct = hasSavings
    ? calcDiscountPercent(lineNormal, lineTotal)
    : 0;

  const optionPills: string[] = [
    item.customization.size,
    item.customization.temperature ?? "",
    item.customization.temperature === "Ice" && item.customization.iceLevel
      ? `Ice ${item.customization.iceLevel}`
      : "",
    item.customization.sugarLevel ?? "",
  ].filter(Boolean);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -24, height: 0 }}
      transition={{ duration: 0.24 }}
      className="flex items-center gap-3.5 py-3.5 border-b border-white/[0.08] last:border-b-0"
    >
      {/* Brand-tinted Circular/Rounded Thumbnail */}
      <div
        style={{ backgroundColor: theme.tintBg }}
        className="h-16 w-16 rounded-full overflow-hidden shrink-0 border-2 border-white/15 shadow-sm"
      >
        <LazyImage
          src={item.image}
          alt={item.name}
          fallbackSrc={FALLBACK_COFFEE_IMAGE}
          className={
            isCutoutImage(item.image)
              ? "object-contain p-1.5"
              : "object-cover"
          }
        />
      </div>

      {/* Info */}
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-[14.5px] font-bold text-cream-50 leading-snug truncate">
              {item.name}
            </h3>
            <p className="text-[11px] text-white/55 truncate mt-0.5">
              {item.brand}
              {optionPills.length > 0 ? ` · ${optionPills.join(", ")}` : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onRemove(item.cartKey)}
            aria-label={`Hapus ${item.name}`}
            className="p-1 text-white/35 hover:text-red-400 transition-colors shrink-0"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Inline Stepper + Crisp White Price Pill (inspired by Reference Image 3) */}
        <div className="mt-2.5 flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2">
            <button
              type="button"
              onClick={() => onUpdateQty(item.cartKey, -1)}
              aria-label={`Kurangi jumlah ${item.name}`}
              className="h-6 w-6 rounded-full bg-white text-obsidian flex items-center justify-center hover:bg-gold transition-colors"
            >
              <Minus className="h-3 w-3" strokeWidth={3} />
            </button>
            <span className="w-5 text-center text-[13px] font-bold text-cream-50 tabular-nums">
              {item.quantity}
            </span>
            <button
              type="button"
              onClick={() => onUpdateQty(item.cartKey, 1)}
              aria-label={`Tambah jumlah ${item.name}`}
              className="h-6 w-6 rounded-full bg-white text-obsidian flex items-center justify-center hover:bg-gold transition-colors"
            >
              <Plus className="h-3 w-3" strokeWidth={3} />
            </button>
          </div>

          <div className="flex items-center gap-2">
            {hasSavings && (
              <span className="text-[10.5px] font-semibold text-emerald-300">
                -{discountPct}%
              </span>
            )}
            <span className="rounded-full bg-white text-obsidian px-3 py-1 text-[12px] font-extrabold tabular-nums">
              {formatRupiah(lineTotal)}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
