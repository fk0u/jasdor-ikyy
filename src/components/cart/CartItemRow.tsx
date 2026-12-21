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

/**
 * Editorial Cart Row inspired by Ref 2 Right ("Your Cart"):
 * Clean stone thumbnail, concise metadata, sage quantity badge, right-aligned tabular price.
 */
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
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20, height: 0 }}
      transition={{ duration: 0.2 }}
      className="flex items-start gap-3.5 py-4 border-b border-line last:border-b-0"
    >
      {/* Stone Studio Thumbnail */}
      <div
        style={{ backgroundColor: theme.tintBg }}
        className="h-16 w-16 rounded-[16px] overflow-hidden shrink-0 border border-line"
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

      {/* Info + Right Price Column */}
      <div className="min-w-0 flex-1 space-y-2.5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-[14.5px] font-semibold tracking-[-0.01em] text-ink leading-snug truncate">
              {item.name}
            </h3>
            <p className="text-[11.5px] text-ink-secondary truncate mt-0.5">
              {item.brand}
              {optionPills.length > 0 ? ` · ${optionPills.join(", ")}` : ""}
            </p>
          </div>

          <div className="text-right shrink-0">
            <p className="font-mono text-[14px] font-bold text-ink leading-snug tabular-nums">
              {formatRupiah(lineTotal)}
            </p>
            {hasSavings && (
              <span className="font-mono text-[10px] font-semibold text-sage">
                -{discountPct}%
              </span>
            )}
          </div>
        </div>

        {/* Bottom Controls: Stepper + Sage Qty Badge + Delete */}
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-canvas-subtle border border-line p-0.5">
            <button
              type="button"
              onClick={() => onUpdateQty(item.cartKey, -1)}
              aria-label={`Kurangi jumlah ${item.name}`}
              className="h-6 w-6 rounded-full bg-canvas-elevated text-ink flex items-center justify-center hover:bg-sage hover:text-canvas transition-colors"
            >
              <Minus className="h-3 w-3" strokeWidth={2.6} />
            </button>
            <span className="px-1.5 font-mono text-[11px] font-bold text-sage tabular-nums">
              {item.quantity}x
            </span>
            <button
              type="button"
              onClick={() => onUpdateQty(item.cartKey, 1)}
              aria-label={`Tambah jumlah ${item.name}`}
              className="h-6 w-6 rounded-full bg-canvas-elevated text-ink flex items-center justify-center hover:bg-sage hover:text-canvas transition-colors"
            >
              <Plus className="h-3 w-3" strokeWidth={2.6} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => onRemove(item.cartKey)}
            aria-label={`Hapus ${item.name}`}
            className="p-1.5 rounded-full text-ink-tertiary hover:text-danger hover:bg-danger/10 transition-colors shrink-0"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
