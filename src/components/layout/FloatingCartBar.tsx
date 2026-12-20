"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { useMounted } from "@/hooks/useMounted";
import { calcOrderPricing, formatRupiah } from "@/lib/format";

export function FloatingCartBar() {
  const mounted = useMounted();
  const items = useCartStore((s) => s.items);

  if (!mounted) return null;

  const pricing = calcOrderPricing(items, {
    isDelivery: false,
    includeBag: false,
  });

  return (
    <AnimatePresence>
      {pricing.totalItems > 0 && (
        <motion.div
          initial={{ y: 110, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 110, opacity: 0 }}
          transition={{ type: "spring", stiffness: 360, damping: 30 }}
          className="fixed bottom-0 inset-x-0 z-40 px-4 pb-4 safe-bottom pointer-events-none"
        >
          <div className="mx-auto max-w-xl pointer-events-auto">
            <Link
              href="/cart"
              className="group flex items-center justify-between gap-3 rounded-[20px] glass-strong border border-gold/35 p-3 pl-4 shadow-elevated hover:border-gold/60 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative h-11 w-11 rounded-[14px] bg-gold-gradient text-obsidian-950 flex items-center justify-center shrink-0 shadow-gold-sm">
                  <ShoppingBag className="h-5 w-5" strokeWidth={2.2} />
                  <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-obsidian-950 text-gold-light border border-gold/50 text-[10px] font-bold flex items-center justify-center">
                    {pricing.totalItems}
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-ink-secondary leading-none">
                    {pricing.totalItems} item di pesananmu
                  </p>
                  <div className="flex items-baseline gap-2 mt-1">
                    <p className="text-[16px] font-bold text-ink leading-none">
                      {formatRupiah(pricing.subtotal)}
                    </p>
                    {pricing.totalSavings > 0 && (
                      <span className="text-[11px] font-medium text-success leading-none truncate">
                        Hemat {formatRupiah(pricing.totalSavings)}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="inline-flex items-center gap-1.5 h-10 px-4 rounded-[14px] bg-gold-gradient text-obsidian-950 text-[13px] font-semibold shrink-0 group-hover:brightness-105 transition-all">
                <span>Checkout</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
