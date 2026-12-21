"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ChevronDown, MapPin } from "lucide-react";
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
      ? { isOpen: true, label: "Sedang Buka · 09.00–21.00" }
      : { isOpen: false, label: "Pre-Order · Buka 09.00" };
  } catch {
    return { isOpen: true, label: "Buka 09.00–21.00 WITA" };
  }
}

/**
 * Bespoke IKYY Personal Monogram Seal — minimalist double-ring editorial emblem.
 */
function IkyyMonogramSeal() {
  return (
    <span className="relative h-10 w-10 rounded-full bg-sage text-canvas flex items-center justify-center shrink-0 shadow-pill">
      <span
        aria-hidden="true"
        className="absolute inset-[3px] rounded-full border border-canvas/25 pointer-events-none"
      />
      <span className="font-editorial italic text-[17px] leading-none tracking-[-0.04em] pr-0.5 select-none">
        Ik
      </span>
    </span>
  );
}

export function StickyHeader({ showOutlet = true }: StickyHeaderProps) {
  const mounted = useMounted();
  const setOutletSheetOpen = useUIStore((s) => s.setOutletSheetOpen);

  const status = useMemo(
    () =>
      mounted
        ? getWitaStatus()
        : { isOpen: true, label: "Buka 09.00–21.00 WITA" },
    [mounted]
  );

  return (
    <header className="sticky top-0 z-40 glass-header safe-top">
      <div className="mx-auto max-w-6xl px-phi-3 sm:px-phi-4 py-phi-2 flex items-center justify-between gap-phi-2">
        {/* Left: IKYY Monogram Seal + City & Live Status */}
        <div className="flex items-center gap-phi-2 min-w-0">
          <Link
            href="/"
            className="shrink-0 hover:scale-[1.03] active:scale-95 transition-transform"
            aria-label={APP_NAME}
          >
            <IkyyMonogramSeal />
          </Link>

          {showOutlet ? (
            <button
              type="button"
              onClick={() => setOutletSheetOpen(true)}
              className="min-w-0 text-left group py-0.5"
            >
              <div className="flex items-center gap-1.5">
                <span className="text-[13.5px] font-bold tracking-[-0.02em] text-ink leading-none">
                  {APP_NAME}
                </span>
                <span className="text-ink-tertiary text-[11px]">·</span>
                <span className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-ink-secondary group-hover:text-ink transition-colors leading-none">
                  <MapPin className="h-3 w-3 text-sage shrink-0" strokeWidth={2.2} />
                  Samarinda
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-ink-tertiary group-hover:translate-y-0.5 transition-transform shrink-0" />
              </div>
              <div className="mt-1 flex items-center gap-1.5">
                <span
                  className={`h-1.5 w-1.5 rounded-full shrink-0 ${
                    status.isOpen ? "bg-success" : "bg-roast"
                  }`}
                />
                <span className="font-mono text-[10px] tracking-[0.02em] text-ink-secondary truncate leading-none">
                  {status.label}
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

        {/* Right: Clean Theme Toggle only */}
        <div className="flex items-center shrink-0">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
