"use client";

import Link from "next/link";
import { ChevronDown, Coffee, MapPin, ShoppingBag } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useCartStore } from "@/store/useCartStore";
import { useUIStore } from "@/store/useUIStore";
import { useMounted } from "@/hooks/useMounted";
import { APP_NAME } from "@/lib/constants";

interface StickyHeaderProps {
  showOutlet?: boolean;
}

export function StickyHeader({ showOutlet = true }: StickyHeaderProps) {
  const mounted = useMounted();
  const items = useCartStore((s) => s.items);
  const selectedOutlet = useUIStore((s) => s.selectedOutlet);
  const setOutletSheetOpen = useUIStore((s) => s.setOutletSheetOpen);
  const setProfileSheetOpen = useUIStore((s) => s.setProfileSheetOpen);

  const totalQty = mounted
    ? items.reduce((sum, item) => sum + item.quantity, 0)
    : 0;

  return (
    <header className="sticky top-0 z-40 glass-light border-b border-ink/[0.05] safe-top">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {showOutlet ? (
          <button
            type="button"
            onClick={() => setOutletSheetOpen(true)}
            className="flex items-center gap-2.5 min-w-0 group text-left rounded-full py-1 pr-3 hover:bg-cream-200/80 transition-colors"
          >
            <span className="h-9 w-9 rounded-full bg-espresso text-gold-light flex items-center justify-center shrink-0 shadow-sm">
              <MapPin className="h-4 w-4" strokeWidth={2.2} />
            </span>
            <div className="min-w-0">
              <p className="text-[10.5px] font-medium text-ink-tertiary leading-none">
                Outlet Pilihan
              </p>
              <p className="text-[13.5px] font-bold text-ink leading-tight mt-0.5 flex items-center gap-1 truncate">
                <span className="truncate">{mounted ? selectedOutlet : "Big Mall Samarinda"}</span>
                <ChevronDown className="h-3.5 w-3.5 text-ink-secondary shrink-0 group-hover:translate-y-0.5 transition-transform" />
              </p>
            </div>
          </button>
        ) : (
          <Link href="/" className="flex items-center gap-2.5 min-w-0">
            <span className="h-9 w-9 rounded-full bg-espresso text-gold-light flex items-center justify-center shrink-0">
              <Coffee className="h-4 w-4" strokeWidth={2.2} />
            </span>
            <span className="font-serif text-[19px] font-bold text-ink tracking-tight truncate">
              {APP_NAME}
            </span>
          </Link>
        )}

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/cart"
            aria-label={`Keranjang belanja, ${totalQty} item`}
            className="relative h-10 w-10 rounded-full bg-white border border-ink/[0.08] shadow-sm flex items-center justify-center text-ink hover:border-espresso/35 transition-colors"
          >
            <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={2} />
            <AnimatePresence>
              {totalQty > 0 && (
                <motion.span
                  key={totalQty}
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.4, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 520, damping: 24 }}
                  className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-roast text-white text-[10.5px] font-bold flex items-center justify-center border-2 border-cream"
                >
                  {totalQty > 99 ? "99+" : totalQty}
                </motion.span>
              )}
            </AnimatePresence>
          </Link>

          <button
            type="button"
            onClick={() => setProfileSheetOpen(true)}
            aria-label="Profil dan pengaturan"
            className="h-10 w-10 rounded-full bg-obsidian text-gold-light flex items-center justify-center shadow-sm hover:bg-espresso transition-colors"
          >
            <Coffee className="h-[18px] w-[18px]" strokeWidth={2} />
          </button>
        </div>
      </div>
    </header>
  );
}
