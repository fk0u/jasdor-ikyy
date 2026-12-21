"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Heart, Home, ShoppingBag, User } from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { useUIStore } from "@/store/useUIStore";
import { useMounted } from "@/hooks/useMounted";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * Minimalist Frosted Floating Dock with Sage Cream live cart bar.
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
    <div className="fixed bottom-0 inset-x-0 z-40 px-phi-3 pb-phi-3 safe-bottom pointer-events-none">
      <div className="mx-auto max-w-[420px] pointer-events-auto space-y-phi-2">
        {/* Sleek Sage Cream Quick Checkout Pill when cart has items */}
        <AnimatePresence>
          {totalQty > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 420, damping: 30 }}
              className="flex justify-center"
            >
              <Link
                href="/cart"
                className="inline-flex items-center gap-2.5 rounded-full bg-sage text-canvas px-4 py-2 text-[12px] font-semibold shadow-pill hover:bg-sage-hover active:scale-[0.97] transition-all"
              >
                <span className="font-mono text-[11px] font-bold px-1.5 py-0.5 rounded-full bg-canvas/10">
                  {totalQty}x
                </span>
                <span className="font-mono font-bold tabular-nums">
                  {formatRupiah(subtotal)}
                </span>
                <span className="inline-flex items-center gap-0.5 font-semibold">
                  Checkout
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.4} />
                </span>
              </Link>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Minimal Frosted Dark Glass Dock — Golden Ratio Padding */}
        <nav
          aria-label="Navigasi utama"
          className="h-[68px] rounded-full glass-dark px-phi-2 grid grid-cols-4 items-center gap-phi-1"
        >
          <button
            type="button"
            onClick={() => {
              setActiveTab("home");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className={cn(
              "relative h-11 rounded-full flex items-center justify-center gap-1.5 text-[12px] font-medium transition-colors",
              activeTab === "home"
                ? "text-canvas font-semibold"
                : "text-ink-secondary hover:text-ink"
            )}
          >
            {activeTab === "home" && (
              <motion.span
                layoutId="dockActivePill"
                transition={{ type: "spring", stiffness: 440, damping: 32 }}
                className="absolute inset-0 rounded-full bg-sage"
              />
            )}
            <Home className="relative z-10 h-4 w-4" strokeWidth={2} />
            <span className="relative z-10">Menu</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("favorites");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className={cn(
              "relative h-11 rounded-full flex items-center justify-center gap-1.5 text-[12px] font-medium transition-colors",
              activeTab === "favorites"
                ? "text-canvas font-semibold"
                : "text-ink-secondary hover:text-ink"
            )}
          >
            {activeTab === "favorites" && (
              <motion.span
                layoutId="dockActivePill"
                transition={{ type: "spring", stiffness: 440, damping: 32 }}
                className="absolute inset-0 rounded-full bg-sage"
              />
            )}
            <span className="relative z-10 flex items-center">
              <Heart
                className={cn(
                  "h-4 w-4",
                  activeTab === "favorites" && "fill-current"
                )}
                strokeWidth={2}
              />
              {mounted && favoriteCount > 0 && activeTab !== "favorites" && (
                <span className="ml-1 font-mono text-[10px] text-sage font-semibold">
                  {favoriteCount}
                </span>
              )}
            </span>
            <span className="relative z-10">Favorit</span>
          </button>

          <Link
            href="/cart"
            className="relative h-11 rounded-full flex items-center justify-center gap-1.5 text-[12px] font-medium text-ink-secondary hover:text-ink transition-colors"
          >
            <ShoppingBag className="h-4 w-4" strokeWidth={1.9} />
            <span>Cart</span>
            {totalQty > 0 && (
              <span className="font-mono text-[10px] font-bold text-sage">
                {totalQty}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setProfileSheetOpen(true)}
            className="h-11 rounded-full flex items-center justify-center gap-1.5 text-[12px] font-medium text-ink-secondary hover:text-ink transition-colors"
          >
            <User className="h-4 w-4" strokeWidth={1.9} />
            <span>Akun</span>
          </button>
        </nav>
      </div>
    </div>
  );
}
