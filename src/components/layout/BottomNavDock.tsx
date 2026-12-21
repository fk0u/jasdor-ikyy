"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Home, ShoppingBag, Sparkles, User } from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { useUIStore } from "@/store/useUIStore";
import { useMounted } from "@/hooks/useMounted";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * Floating Curved Obsidian Bottom Dock inspired by Cuppio reference images.
 * Features elevated center quick-order orb + live cart badge.
 */
export function BottomNavDock() {
  const mounted = useMounted();
  const items = useCartStore((s) => s.items);
  const activeTab = useUIStore((s) => s.activeTab);
  const setActiveTab = useUIStore((s) => s.setActiveTab);
  const favoriteCount = useUIStore((s) => s.favoriteIds.length);
  const setProfileSheetOpen = useUIStore((s) => s.setProfileSheetOpen);

  const totalQty = mounted
    ? items.reduce((sum, i) => sum + i.quantity, 0)
    : 0;
  const subtotal = mounted
    ? items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0)
    : 0;

  return (
    <div className="fixed bottom-0 inset-x-0 z-40 px-3.5 pb-3.5 safe-bottom pointer-events-none">
      <div className="mx-auto max-w-[460px] pointer-events-auto">
        {/* Mini floating subtotal pill right above dock when cart has items */}
        <AnimatePresence>
          {totalQty > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.94 }}
              transition={{ type: "spring", stiffness: 420, damping: 30 }}
              className="flex justify-center mb-2.5"
            >
              <Link
                href="/cart"
                className="inline-flex items-center gap-2 rounded-full bg-espresso text-cream-50 px-4 py-1.5 text-[12px] font-semibold shadow-pill border border-white/10 hover:bg-espresso-light transition-colors"
              >
                <Sparkles className="h-3.5 w-3.5 text-gold-light" />
                <span>{totalQty} item</span>
                <span className="text-white/40">•</span>
                <span className="tabular-nums">{formatRupiah(subtotal)}</span>
              </Link>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Obsidian Dock */}
        <nav
          aria-label="Navigasi utama"
          className="relative h-[68px] rounded-[30px] glass-dark border border-white/[0.1] shadow-dock px-3 grid grid-cols-5 items-center"
        >
          {/* Home */}
          <button
            type="button"
            onClick={() => {
              setActiveTab("home");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className={cn(
              "flex flex-col items-center justify-center gap-1 py-1.5 transition-colors relative",
              activeTab === "home" ? "text-cream-50" : "text-white/45 hover:text-white/75"
            )}
          >
            <Home className="h-5 w-5" strokeWidth={activeTab === "home" ? 2.2 : 1.8} />
            <span className="text-[10px] font-medium leading-none">Menu</span>
            {activeTab === "home" && (
              <motion.span
                layoutId="dockActiveDot"
                className="h-1 w-1 rounded-full bg-gold mt-0.5"
              />
            )}
          </button>

          {/* Favorites */}
          <button
            type="button"
            onClick={() => {
              setActiveTab("favorites");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className={cn(
              "flex flex-col items-center justify-center gap-1 py-1.5 transition-colors relative",
              activeTab === "favorites"
                ? "text-cream-50"
                : "text-white/45 hover:text-white/75"
            )}
          >
            <div className="relative">
              <Heart
                className={cn(
                  "h-5 w-5",
                  activeTab === "favorites" && "fill-gold text-gold"
                )}
                strokeWidth={activeTab === "favorites" ? 2.2 : 1.8}
              />
              {mounted && favoriteCount > 0 && (
                <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-roast text-[9px] font-bold text-white flex items-center justify-center">
                  {favoriteCount}
                </span>
              )}
            </div>
            <span className="text-[10px] font-medium leading-none">Favorit</span>
            {activeTab === "favorites" && (
              <motion.span
                layoutId="dockActiveDot"
                className="h-1 w-1 rounded-full bg-gold mt-0.5"
              />
            )}
          </button>

          {/* Elevated Center Quick Order / Cart Orb */}
          <div className="flex items-center justify-center">
            <Link
              href="/cart"
              aria-label={`Buka keranjang, ${totalQty} item`}
              className="group relative -mt-8 h-[60px] w-[60px] rounded-full bg-gradient-to-br from-gold-light via-gold to-[#BA8B25] text-obsidian flex items-center justify-center shadow-[0_10px_28px_rgba(212,166,66,0.45)] border-[4px] border-cream transition-transform active:scale-95 hover:scale-105"
            >
              <ShoppingBag className="h-6 w-6" strokeWidth={2.2} />
              <AnimatePresence>
                {totalQty > 0 && (
                  <motion.span
                    key={totalQty}
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.4, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 520, damping: 22 }}
                    className="absolute -top-1 -right-1 min-w-[22px] h-[22px] px-1 rounded-full bg-obsidian text-gold-light border-2 border-cream text-[10.5px] font-bold flex items-center justify-center"
                  >
                    {totalQty > 99 ? "99+" : totalQty}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
          </div>

          {/* Cart Shortcut */}
          <Link
            href="/cart"
            className="flex flex-col items-center justify-center gap-1 py-1.5 text-white/45 hover:text-white/80 transition-colors"
          >
            <ShoppingBag className="h-5 w-5" strokeWidth={1.8} />
            <span className="text-[10px] font-medium leading-none">Order</span>
          </Link>

          {/* Profile / Preferences Sheet */}
          <button
            type="button"
            onClick={() => setProfileSheetOpen(true)}
            className="flex flex-col items-center justify-center gap-1 py-1.5 text-white/45 hover:text-white/80 transition-colors"
          >
            <User className="h-5 w-5" strokeWidth={1.8} />
            <span className="text-[10px] font-medium leading-none">Akun</span>
          </button>
        </nav>
      </div>
    </div>
  );
}
