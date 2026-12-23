"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Heart, MapPin, ShoppingBag, User } from "lucide-react";
import { useCartStore } from "@/store/useCartStore";
import { useUIStore } from "@/store/useUIStore";
import { useMounted } from "@/hooks/useMounted";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { APP_NAME } from "@/lib/constants";

interface StickyHeaderProps {
  showOutlet?: boolean;
}

function getWitaStatus(): { isOpen: boolean; label: string } {
  try {
    const formatter = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Makassar",
      hour: "2-digit",
      hour12: false,
    });
    const hour = Number(
      formatter.formatToParts(new Date()).find((p) => p.type === "hour")
        ?.value ?? 12
    );
    return hour >= 9 && hour < 21
      ? { isOpen: true, label: "Buka · 09.00–21.00" }
      : { isOpen: false, label: "Pre-Order · 09.00" };
  } catch {
    return { isOpen: true, label: "09.00–21.00 WITA" };
  }
}

export function StickyHeader({ showOutlet = true }: StickyHeaderProps) {
  const mounted = useMounted();
  const items = useCartStore((s) => s.items);
  const favoriteCount = useUIStore((s) => s.favoriteIds.length);
  const setOutletSheetOpen = useUIStore((s) => s.setOutletSheetOpen);
  const setProfileSheetOpen = useUIStore((s) => s.setProfileSheetOpen);
  const setCartModalOpen = useUIStore((s) => s.setCartModalOpen);

  const totalQty = mounted
    ? items.reduce((sum, item) => sum + item.quantity, 0)
    : 0;

  const status = useMemo(
    () =>
      mounted
        ? getWitaStatus()
        : { isOpen: true, label: "09.00–21.00 WITA" },
    [mounted]
  );

  return (
    <header className="sticky top-0 z-40 glass-header safe-top">
      <div className="mx-auto max-w-6xl px-phi-3 sm:px-phi-4 py-phi-2 flex items-center justify-between gap-2">
        {/* Left: Original IKYY Icon + Name + City/Open Status */}
        <div className="flex items-center gap-2.5 min-w-0">
          <Link
            href="/"
            className="h-10 w-10 rounded-[12px] overflow-hidden border border-line shrink-0 active:scale-95 transition-transform"
            aria-label={APP_NAME}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/icons/ikyy-logo.png"
              alt={APP_NAME}
              width={40}
              height={40}
              decoding="async"
              className="h-full w-full object-cover"
            />
          </Link>

          {showOutlet ? (
            <button
              type="button"
              onClick={() => setOutletSheetOpen(true)}
              className="min-w-0 text-left group py-0.5"
            >
              <p className="text-[14px] font-bold tracking-[-0.02em] text-ink leading-none truncate">
                {APP_NAME}
              </p>
              <div className="mt-1 flex items-center gap-1.5">
                <span
                  className={`h-1.5 w-1.5 rounded-full shrink-0 ${
                    status.isOpen ? "bg-success" : "bg-roast"
                  }`}
                />
                <span className="font-mono text-[10px] text-ink-secondary truncate leading-none inline-flex items-center gap-1">
                  <MapPin className="h-2.5 w-2.5 text-sage shrink-0" />
                  Samarinda · {status.label}
                </span>
              </div>
            </button>
          ) : (
            <Link href="/" className="min-w-0">
              <p className="text-[14px] font-bold tracking-[-0.02em] text-ink leading-none">
                {APP_NAME}
              </p>
              <p className="mt-1 font-mono text-[10px] text-ink-secondary leading-none">
                Samarinda · {status.label}
              </p>
            </Link>
          )}
        </div>

        {/* Right: All Navigation Controls cleanly in Top Header (No Bottom Dock!) */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <Link
            href="/favorites"
            aria-label="Menu Favorit"
            title="Favorit"
            className="relative h-10 w-10 rounded-full bg-canvas-elevated border border-line flex items-center justify-center text-ink-secondary hover:text-ink hover:border-sage/45 transition-colors"
          >
            <Heart className="h-[17px] w-[17px]" strokeWidth={1.85} />
            {mounted && favoriteCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-roast text-canvas font-mono text-[9px] font-bold flex items-center justify-center">
                {favoriteCount}
              </span>
            )}
          </Link>

          <ThemeToggle />

          <button
            type="button"
            onClick={() => setProfileSheetOpen(true)}
            aria-label="Akun dan Pengaturan"
            title="Akun & Pengaturan"
            className="h-10 w-10 rounded-full bg-canvas-elevated border border-line flex items-center justify-center text-ink-secondary hover:text-ink hover:border-sage/45 transition-colors"
          >
            <User className="h-[17px] w-[17px]" strokeWidth={1.85} />
          </button>

          <button
            type="button"
            onClick={() => setCartModalOpen(true)}
            aria-label={`Buka keranjang, ${totalQty} item`}
            title="Keranjang & Order"
            className="relative h-10 px-3.5 rounded-full bg-sage text-canvas font-semibold text-[12.5px] inline-flex items-center gap-1.5 hover:bg-sage-hover active:scale-95 transition-all"
          >
            <ShoppingBag className="h-4 w-4" strokeWidth={2.1} />
            <span className="font-mono font-bold tabular-nums">{totalQty}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
