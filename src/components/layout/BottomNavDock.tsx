"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Compass,
  Heart,
  Home,
  ShoppingBag,
  User,
} from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { useUIStore } from "@/store/useUIStore";
import { useMounted } from "@/hooks/useMounted";
import { formatRupiah } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * Icon-only Floating Frosted Dock:
 * Inactive items show icon only; active item expands smoothly to reveal its label.
 */
export function BottomNavDock() {
  const mounted = useMounted();
  const pathname = usePathname();
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const setActiveTab = useUIStore((s) => s.setActiveTab);
  const favoriteCount = useUIStore((s) => s.favoriteIds.length);
  const isProfileOpen = useUIStore((s) => s.isProfileSheetOpen);
  const setProfileSheetOpen = useUIStore((s) => s.setProfileSheetOpen);

  const totalQty = mounted
    ? items.reduce((sum, i) => sum + i.quantity, 0)
    : 0;
  const subtotal = mounted
    ? items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0)
    : 0;

  const isMenuRoute =
    pathname.startsWith("/menu") || pathname.startsWith("/brand");
  const isFavoritesRoute = pathname.startsWith("/favorites");
  const isCartRoute = pathname.startsWith("/cart");
  const isHomeRoute = pathname === "/";

  const currentNav = isProfileOpen
    ? "account"
    : isCartRoute
      ? "cart"
      : isFavoritesRoute
        ? "favorites"
        : isMenuRoute
          ? "menu"
          : "home";

  return (
    <div className="fixed bottom-0 inset-x-0 z-40 px-phi-3 pb-phi-3 safe-bottom pointer-events-none">
      <div className="mx-auto max-w-[380px] pointer-events-auto space-y-phi-2">
        {/* Compact Quick Checkout Pill when cart has items */}
        <AnimatePresence>
          {totalQty > 0 && !isCartRoute && (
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
                <span className="font-mono text-[11px] font-bold px-1.5 py-0.5 rounded-full bg-canvas/15">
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

        {/* Icon-First Dock: Active item reveals label */}
        <nav
          aria-label="Navigasi utama"
          className="h-[64px] rounded-full glass-dark px-phi-2 flex items-center justify-between gap-1"
        >
          {/* Home */}
          <button
            type="button"
            aria-label="Beranda"
            onClick={() => {
              setActiveTab("home");
              if (!isHomeRoute) {
                router.push("/");
              } else {
                window.scrollTo({ top: 0, behavior: "smooth" });
              }
            }}
            className={cn(
              "relative h-11 rounded-full flex items-center justify-center gap-2 transition-all duration-200",
              currentNav === "home"
                ? "px-4 text-canvas font-semibold"
                : "w-11 text-ink-secondary hover:text-ink"
            )}
          >
            {currentNav === "home" && (
              <motion.span
                layoutId="dockActivePill"
                transition={{ type: "spring", stiffness: 440, damping: 32 }}
                className="absolute inset-0 rounded-full bg-sage"
              />
            )}
            <Home className="relative z-10 h-[18px] w-[18px] shrink-0" strokeWidth={2} />
            {currentNav === "home" && (
              <span className="relative z-10 text-[12px] whitespace-nowrap">
                Home
              </span>
            )}
          </button>

          {/* All Menu */}
          <Link
            href="/menu"
            aria-label="Semua Menu"
            className={cn(
              "relative h-11 rounded-full flex items-center justify-center gap-2 transition-all duration-200",
              currentNav === "menu"
                ? "px-4 text-canvas font-semibold"
                : "w-11 text-ink-secondary hover:text-ink"
            )}
          >
            {currentNav === "menu" && (
              <motion.span
                layoutId="dockActivePill"
                transition={{ type: "spring", stiffness: 440, damping: 32 }}
                className="absolute inset-0 rounded-full bg-sage"
              />
            )}
            <Compass className="relative z-10 h-[18px] w-[18px] shrink-0" strokeWidth={2} />
            {currentNav === "menu" && (
              <span className="relative z-10 text-[12px] whitespace-nowrap">
                Menu
              </span>
            )}
          </Link>

          {/* Favorites -> Dedicated /favorites route */}
          <Link
            href="/favorites"
            aria-label="Favorit"
            className={cn(
              "relative h-11 rounded-full flex items-center justify-center gap-2 transition-all duration-200",
              currentNav === "favorites"
                ? "px-4 text-canvas font-semibold"
                : "w-11 text-ink-secondary hover:text-ink"
            )}
          >
            {currentNav === "favorites" && (
              <motion.span
                layoutId="dockActivePill"
                transition={{ type: "spring", stiffness: 440, damping: 32 }}
                className="absolute inset-0 rounded-full bg-sage"
              />
            )}
            <span className="relative z-10 flex items-center justify-center">
              <Heart
                className={cn(
                  "h-[18px] w-[18px] shrink-0",
                  currentNav === "favorites" && "fill-current"
                )}
                strokeWidth={2}
              />
              {mounted && favoriteCount > 0 && currentNav !== "favorites" && (
                <span className="absolute -top-1.5 -right-2 min-w-[15px] h-[15px] px-1 rounded-full bg-roast text-canvas font-mono text-[9px] font-bold flex items-center justify-center">
                  {favoriteCount}
                </span>
              )}
            </span>
            {currentNav === "favorites" && (
              <span className="relative z-10 text-[12px] whitespace-nowrap">
                Favorit
              </span>
            )}
          </Link>

          {/* Cart */}
          <Link
            href="/cart"
            aria-label={`Keranjang, ${totalQty} item`}
            className={cn(
              "relative h-11 rounded-full flex items-center justify-center gap-2 transition-all duration-200",
              currentNav === "cart"
                ? "px-4 text-canvas font-semibold"
                : "w-11 text-ink-secondary hover:text-ink"
            )}
          >
            {currentNav === "cart" && (
              <motion.span
                layoutId="dockActivePill"
                transition={{ type: "spring", stiffness: 440, damping: 32 }}
                className="absolute inset-0 rounded-full bg-sage"
              />
            )}
            <span className="relative z-10 flex items-center justify-center">
              <ShoppingBag
                className="h-[18px] w-[18px] shrink-0"
                strokeWidth={2}
              />
              {totalQty > 0 && currentNav !== "cart" && (
                <span className="absolute -top-1.5 -right-2 min-w-[15px] h-[15px] px-1 rounded-full bg-sage text-canvas font-mono text-[9px] font-bold flex items-center justify-center">
                  {totalQty > 99 ? "99+" : totalQty}
                </span>
              )}
            </span>
            {currentNav === "cart" && (
              <span className="relative z-10 text-[12px] whitespace-nowrap">
                Cart
              </span>
            )}
          </Link>

          {/* Account */}
          <button
            type="button"
            aria-label="Akun"
            onClick={() => setProfileSheetOpen(true)}
            className={cn(
              "relative h-11 rounded-full flex items-center justify-center gap-2 transition-all duration-200",
              currentNav === "account"
                ? "px-4 text-canvas font-semibold"
                : "w-11 text-ink-secondary hover:text-ink"
            )}
          >
            {currentNav === "account" && (
              <motion.span
                layoutId="dockActivePill"
                transition={{ type: "spring", stiffness: 440, damping: 32 }}
                className="absolute inset-0 rounded-full bg-sage"
              />
            )}
            <User className="relative z-10 h-[18px] w-[18px] shrink-0" strokeWidth={2} />
            {currentNav === "account" && (
              <span className="relative z-10 text-[12px] whitespace-nowrap">
                Akun
              </span>
            )}
          </button>
        </nav>
      </div>
    </div>
  );
}
