"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Minus, Plus, Trash2 } from "lucide-react";
import type { CartItem } from "@/types";
import { calcDiscountPercent, formatRupiah } from "@/lib/format";
import { FALLBACK_COFFEE_IMAGE } from "@/lib/constants";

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
  const [imgSrc, setImgSrc] = useState(item.image);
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
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -24, height: 0 }}
      transition={{ duration: 0.24 }}
      className="rounded-[18px] bg-obsidian-800/85 border border-white/[0.08] p-3.5 flex gap-3.5"
    >
      {/* Thumbnail */}
      <div className="h-20 w-20 sm:h-22 sm:w-22 rounded-[14px] overflow-hidden bg-obsidian-700 shrink-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imgSrc}
          alt={item.name}
          onError={() => {
            if (imgSrc !== FALLBACK_COFFEE_IMAGE) {
              setImgSrc(FALLBACK_COFFEE_IMAGE);
            }
          }}
          className="h-full w-full object-cover"
        />
      </div>

      {/* Details */}
      <div className="min-w-0 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-gold/85 leading-none">
              {item.brand}
            </p>
            <h3 className="mt-1 text-[14.5px] font-semibold text-ink leading-snug line-clamp-1">
              {item.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onRemove(item.cartKey)}
            aria-label={`Hapus ${item.name}`}
            className="p-1.5 -mr-1 -mt-1 rounded-lg text-ink-tertiary hover:text-danger hover:bg-danger-bg transition-colors shrink-0"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>

        {/* Customization tags */}
        {optionPills.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {optionPills.map((pill) => (
              <span
                key={pill}
                className="rounded-full bg-white/[0.05] border border-white/[0.07] px-2 py-0.5 text-[10.5px] text-ink-secondary"
              >
                {pill}
              </span>
            ))}
          </div>
        )}

        {/* Price + Stepper */}
        <div className="mt-3 flex items-end justify-between gap-2">
          <div>
            {hasSavings && (
              <div className="flex items-center gap-1.5 mb-0.5">
                <span className="text-[11px] text-ink-tertiary line-through">
                  {formatRupiah(lineNormal)}
                </span>
                <span className="text-[10.5px] font-medium text-success">
                  -{discountPct}%
                </span>
              </div>
            )}
            <p className="text-[15px] font-bold text-ink leading-none tabular-nums">
              {formatRupiah(lineTotal)}
            </p>
          </div>

          <div className="h-9 rounded-[11px] bg-obsidian-900 border border-white/[0.1] px-1 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onUpdateQty(item.cartKey, -1)}
              aria-label={`Kurangi jumlah ${item.name}`}
              className="h-7 w-7 rounded-[8px] flex items-center justify-center text-ink-secondary hover:text-ink hover:bg-white/[0.08] transition-colors"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-5 text-center text-[13px] font-semibold text-ink tabular-nums">
              {item.quantity}
            </span>
            <button
              type="button"
              onClick={() => onUpdateQty(item.cartKey, 1)}
              aria-label={`Tambah jumlah ${item.name}`}
              className="h-7 w-7 rounded-[8px] flex items-center justify-center text-ink-secondary hover:text-ink hover:bg-white/[0.08] transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
