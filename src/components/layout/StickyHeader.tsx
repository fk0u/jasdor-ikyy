"use client";

import Link from "next/link";
import { ChevronDown, MapPin, ShoppingBag, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useCartStore } from "@/store/useCartStore";
import { useUIStore } from "@/store/useUIStore";
import { useMounted } from "@/hooks/useMounted";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { APP_NAME } from "@/lib/constants";

interface StickyHeaderProps {
  showOutlet?: boolean;
}

function BrandMark() {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className="h-5 w-5 text-sage"
    >
      <path
        d="M14 3.5C8.8 3.5 5 7.7 5 13.6c0 5.6 3.7 10.9 9 10.9s9-5.3 9-10.9C23 7.7 19.2 3.5 14 3.5Z"
        stroke="currentColor"
        strokeWidth="1.7"
      />
      <path
        d="M14.4 4.2c-2.6 3.2-2.7 7.1-.1 10.2 2.5 3.1 2.4 6.6-.4 9.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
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
    <header className="sticky top-0 z-40 glass-header safe-top">
      <div className="mx-auto max-w-6xl px-phi-3 sm:px-phi-4 py-phi-2 flex items-center justify-between gap-phi-2">
        {/* Left: Minimalist Brand + Outlet Pill */}
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/"
            className="flex items-center gap-2 shrink-0 group"
            aria-label={APP_NAME}
          >
            <span className="h-9 w-9 rounded-full bg-canvas-subtle border border-line flex items-center justify-center group-hover:border-sage/40 transition-colors">
              <BrandMark />
            </span>
            <span className="hidden sm:inline text-[14px] font-semibold tracking-[-0.02em] text-ink">
              {APP_NAME}
            </span>
          </Link>

          {showOutlet && (
            <button
              type="button"
              onClick={() => setOutletSheetOpen(true)}
              className="flex items-center gap-2 min-w-0 group text-left rounded-full bg-canvas-elevated border border-line px-3 py-1.5 hover:border-sage/35 transition-colors"
            >
              <MapPin
                className="h-3.5 w-3.5 text-sage shrink-0"
                strokeWidth={2}
              />
              <span className="text-[12.5px] font-medium text-ink truncate max-w-[155px] sm:max-w-[220px]">
                {mounted ? selectedOutlet : "Big Mall Samarinda"}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-ink-secondary shrink-0 group-hover:translate-y-0.5 transition-transform" />
            </button>
          )}
        </div>

        {/* Right: Minimal Line-Art Action Orbs */}
        <div className="flex items-center gap-2 shrink-0">
          <ThemeToggle />

          <button
            type="button"
            onClick={() => setProfileSheetOpen(true)}
            aria-label="Profil dan pengaturan"
            className="h-10 w-10 rounded-full bg-canvas-elevated border border-line flex items-center justify-center text-ink-secondary hover:text-ink hover:border-sage/35 transition-colors"
          >
            <User className="h-[17px] w-[17px]" strokeWidth={1.8} />
          </button>

          <Link
            href="/cart"
            aria-label={`Keranjang belanja, ${totalQty} item`}
            className="relative h-10 w-10 rounded-full bg-canvas-elevated border border-line flex items-center justify-center text-ink hover:border-sage/40 transition-colors"
          >
            <ShoppingBag className="h-[17px] w-[17px]" strokeWidth={1.8} />
            <AnimatePresence>
              {totalQty > 0 && (
                <motion.span
                  key={totalQty}
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.4, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 460, damping: 26 }}
                  className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-sage text-cream-50 font-mono text-[10px] font-bold flex items-center justify-center border-2 border-canvas"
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
