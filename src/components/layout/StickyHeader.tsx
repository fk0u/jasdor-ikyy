"use client";

import Link from "next/link";
import { Coffee, ShoppingBag, SlidersHorizontal } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useCartStore } from "@/store/useCartStore";
import { useUIStore } from "@/store/useUIStore";
import { useMounted } from "@/hooks/useMounted";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";

interface StickyHeaderProps {
  showBrandSwitcher?: boolean;
}

export function StickyHeader({ showBrandSwitcher = true }: StickyHeaderProps) {
  const mounted = useMounted();
  const items = useCartStore((s) => s.items);
  const reopenOnboarding = useUIStore((s) => s.reopenOnboarding);

  const totalQty = mounted
    ? items.reduce((sum, item) => sum + item.quantity, 0)
    : 0;

  return (
    <header className="sticky top-0 z-40 glass border-b border-white/[0.07] safe-top">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <Link
          href="/"
          className="flex items-center gap-3 min-w-0 group focus-visible:rounded-xl"
        >
          <div className="relative h-10 w-10 rounded-[13px] bg-obsidian-800 border border-gold/35 flex items-center justify-center shadow-gold-sm shrink-0 group-hover:border-gold/60 transition-colors">
            <Coffee className="h-5 w-5 text-gold-light" strokeWidth={1.9} />
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-gold border-2 border-obsidian-900" />
          </div>
          <div className="min-w-0">
            <p className="font-serif text-[18px] leading-none font-semibold tracking-tight gold-text truncate">
              {APP_NAME}
            </p>
            <p className="text-[11px] text-ink-secondary leading-none mt-1 truncate">
              {APP_TAGLINE}
            </p>
          </div>
        </Link>

        <div className="flex items-center gap-2 shrink-0">
          {showBrandSwitcher && (
            <button
              type="button"
              onClick={reopenOnboarding}
              title="Pilih ulang brand favorit"
              className="hidden sm:inline-flex items-center gap-1.5 h-10 px-3 rounded-[12px] bg-obsidian-800/80 border border-white/[0.08] text-xs font-medium text-ink-secondary hover:text-ink hover:border-gold/35 transition-colors"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-gold" />
              <span>Brand</span>
            </button>
          )}

          {showBrandSwitcher && (
            <button
              type="button"
              onClick={reopenOnboarding}
              aria-label="Pilih brand favorit"
              className="sm:hidden inline-flex items-center justify-center h-10 w-10 rounded-[12px] bg-obsidian-800/80 border border-white/[0.08] text-ink-secondary hover:text-gold transition-colors"
            >
              <SlidersHorizontal className="h-4 w-4" />
            </button>
          )}

          <Link
            href="/cart"
            aria-label={`Keranjang belanja, ${totalQty} item`}
            className="relative inline-flex items-center justify-center h-10 w-10 rounded-[12px] bg-obsidian-800/90 border border-white/[0.09] hover:border-gold/45 text-ink transition-colors"
          >
            <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.9} />
            <AnimatePresence>
              {totalQty > 0 && (
                <motion.span
                  key={totalQty}
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.4, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 500, damping: 24 }}
                  className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-gold-gradient text-obsidian-950 text-[11px] font-bold flex items-center justify-center shadow-gold-sm"
                >
                  {totalQty > 99 ? "99+" : totalQty}
                </motion.span>
              )}
            </AnimatePresence>
          </Link>
        </div>
      </div>
    </header>
  );
}
